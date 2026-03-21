import { NextRequest, NextResponse } from 'next/server';
import { getStripeClient, getStripeProductId, resolveMonthlySubscriptionPrice } from '@/lib/stripe';

export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  const origin = request.nextUrl.origin;
  const fallbackPaymentLink = process.env.STRIPE_PAYMENT_LINK_URL?.trim();

  try {
    const stripe = getStripeClient();
    const productId = getStripeProductId();
    const formData = await request.formData();
    const source = formData.get('source');

    const price = await resolveMonthlySubscriptionPrice(stripe, productId);
    const session = await stripe.checkout.sessions.create({
      mode: 'subscription',
      billing_address_collection: 'auto',
      allow_promotion_codes: true,
      success_url: `${origin}/suscripcion/exito?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/suscripcion/cancelada`,
      line_items: [
        {
          price: price.id,
          quantity: 1,
        },
      ],
      metadata: {
        productId,
        source: typeof source === 'string' && source.length > 0 ? source : 'legal-mine-home',
      },
      subscription_data: {
        metadata: {
          productId,
        },
      },
    });

    if (!session.url) {
      throw new Error('Stripe no devolvió una URL de checkout');
    }

    return NextResponse.redirect(session.url, { status: 303 });
  } catch (error) {
    const reason = resolveCheckoutErrorReason(error);
    console.error('[stripe-checkout]', { reason, error });

    if (fallbackPaymentLink) {
      return NextResponse.redirect(fallbackPaymentLink, { status: 303 });
    }

    const cancelUrl = new URL('/suscripcion/cancelada', origin);
    cancelUrl.searchParams.set('reason', reason);
    return NextResponse.redirect(cancelUrl, { status: 303 });
  }
}

function resolveCheckoutErrorReason(error: unknown): string {
  const message = error instanceof Error ? error.message : '';

  if (message.includes('STRIPE_SECRET_KEY')) {
    return 'missing-secret-key';
  }

  if (message.includes('No encontré un precio mensual activo')) {
    return 'missing-monthly-price';
  }

  if (message.includes('No encontré un precio base para crear mensual')) {
    return 'missing-price-seed';
  }

  if (message.includes('ya no existe en Stripe')) {
    return 'missing-product';
  }

  if (message.includes('Stripe no devolvió una URL de checkout')) {
    return 'missing-checkout-url';
  }

  return 'checkout-error';
}

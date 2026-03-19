import { NextRequest, NextResponse } from 'next/server';
import { getStripeClient, getStripeProductId, resolveMonthlySubscriptionPrice } from '@/lib/stripe';

export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  const origin = request.nextUrl.origin;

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
    console.error('[stripe-checkout]', error);
    return NextResponse.redirect(new URL('/suscripcion/cancelada', origin), { status: 303 });
  }
}

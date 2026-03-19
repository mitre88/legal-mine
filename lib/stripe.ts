import Stripe from 'stripe';

const DEFAULT_PRODUCT_ID = 'prod_UB74ftGKdK4iWA';

let stripeClient: Stripe | null = null;

export function getStripeClient(): Stripe {
  const secretKey = process.env.STRIPE_SECRET_KEY?.trim();

  if (!secretKey) {
    throw new Error('STRIPE_SECRET_KEY no está configurada');
  }

  if (!stripeClient) {
    stripeClient = new Stripe(secretKey);
  }

  return stripeClient;
}

export function getStripeProductId(): string {
  return process.env.STRIPE_PRODUCT_ID?.trim() || DEFAULT_PRODUCT_ID;
}

export async function resolveMonthlySubscriptionPrice(
  stripe: Stripe,
  productId: string
): Promise<Stripe.Price> {
  const product = await stripe.products.retrieve(productId, {
    expand: ['default_price'],
  });

  if ('deleted' in product && product.deleted) {
    throw new Error(`El producto ${productId} ya no existe en Stripe`);
  }

  const defaultPrice = extractMonthlyPrice(product.default_price);
  if (defaultPrice) {
    return defaultPrice;
  }

  const prices = await stripe.prices.list({
    product: productId,
    active: true,
    limit: 100,
    type: 'recurring',
  });

  const monthlyPrice = prices.data.find((price) => {
    return price.active && price.type === 'recurring' && price.recurring?.interval === 'month';
  });

  if (!monthlyPrice) {
    throw new Error(`No encontré un precio mensual activo para ${productId}`);
  }

  return monthlyPrice;
}

function extractMonthlyPrice(price: string | Stripe.Price | null | undefined): Stripe.Price | null {
  if (!price || typeof price === 'string') {
    return null;
  }

  if (!price.active || price.type !== 'recurring') {
    return null;
  }

  if (price.recurring?.interval !== 'month') {
    return null;
  }

  return price;
}

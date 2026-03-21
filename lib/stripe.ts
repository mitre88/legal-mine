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
    const seedPrice = await resolveSeedPriceForMonthly(stripe, productId, product.default_price);
    if (!seedPrice) {
      throw new Error(`No encontré un precio base para crear mensual en ${productId}`);
    }

    const createdMonthlyPrice = await stripe.prices.create({
      product: productId,
      currency: seedPrice.currency,
      unit_amount: seedPrice.unitAmount,
      recurring: {
        interval: 'month',
      },
      nickname: 'Mensual auto-generado LegalMine',
      metadata: {
        legalmine_auto_generated: 'true',
      },
    });

    return createdMonthlyPrice;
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

interface SeedPrice {
  unitAmount: number;
  currency: string;
}

async function resolveSeedPriceForMonthly(
  stripe: Stripe,
  productId: string,
  defaultPrice: string | Stripe.Price | null | undefined
): Promise<SeedPrice | null> {
  const defaultSeed = toSeedPrice(defaultPrice);
  if (defaultSeed) {
    return defaultSeed;
  }

  const allPrices = await stripe.prices.list({
    product: productId,
    active: true,
    limit: 100,
  });

  for (const price of allPrices.data) {
    const parsed = toSeedPrice(price);
    if (parsed) {
      return parsed;
    }
  }

  return null;
}

function toSeedPrice(price: string | Stripe.Price | null | undefined): SeedPrice | null {
  if (!price || typeof price === 'string' || !price.active) {
    return null;
  }

  if (typeof price.unit_amount !== 'number' || price.unit_amount <= 0) {
    return null;
  }

  return {
    unitAmount: price.unit_amount,
    currency: price.currency,
  };
}

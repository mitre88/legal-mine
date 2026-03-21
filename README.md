# LegalMine

Plataforma web para análisis de documentos legales con Moonshot AI.

## Variables de entorno

Este proyecto **no pide API key al usuario final**.  
La API key se configura únicamente del lado servidor.

Configura estas variables:

- `MOONSHOT_API_KEY`: API key privada de Moonshot.
- `MOONSHOT_MODEL`: ID del modelo de Moonshot (recomendado: `kimi-k2.5`).
- `MOONSHOT_BASE_URL`: endpoint API (recomendado: `https://api.moonshot.ai/v1`).
- `STRIPE_SECRET_KEY`: API key secreta de Stripe para crear Checkout Sessions.
- `STRIPE_PRODUCT_ID`: producto de Stripe usado para suscripción (por defecto `prod_UB74ftGKdK4iWA`).
  Si no existe precio mensual activo, la API intenta crearlo automáticamente usando un precio activo del producto.
- `STRIPE_PAYMENT_LINK_URL` (opcional): fallback directo a un Payment Link de Stripe si no quieres depender del flujo API.

## Desarrollo local

1. Crea tu archivo de entorno:

```bash
cp .env.example .env.local
```

2. Edita `.env.local` con tus valores reales.

3. Ejecuta:

```bash
npm install
npm run dev
```

## Deploy (Vercel)

Define las mismas variables en Vercel para `Production`, `Preview` y `Development`:

- `MOONSHOT_API_KEY`
- `MOONSHOT_MODEL`
- `MOONSHOT_BASE_URL`
- `STRIPE_SECRET_KEY`
- `STRIPE_PRODUCT_ID`
- `STRIPE_PAYMENT_LINK_URL` (opcional)

Después despliega normalmente (`vercel --prod` o desde Git).

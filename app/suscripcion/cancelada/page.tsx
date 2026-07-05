'use client';

import { Suspense } from 'react';
import Link from 'next/link';
import { ChevronLeft, CircleAlert } from 'lucide-react';
import { useSearchParams } from 'next/navigation';

const reasonCopy: Record<string, { title: string; description: string }> = {
  'missing-secret-key': {
    title: 'Falta configurar STRIPE_SECRET_KEY',
    description:
      'El servidor no tiene la clave secreta de Stripe en producción. Agrega STRIPE_SECRET_KEY en Vercel y vuelve a desplegar.',
  },
  'missing-monthly-price': {
    title: 'No hay precio mensual activo',
    description:
      'El producto de Stripe no tiene una Price recurrente mensual activa. Crea o activa una price mensual para continuar.',
  },
  'missing-price-seed': {
    title: 'No hay precio base para crear mensual',
    description:
      'Stripe no encontró un precio base activo en el producto para generar la suscripción mensual automáticamente.',
  },
  'missing-product': {
    title: 'Producto de Stripe no encontrado',
    description:
      'El STRIPE_PRODUCT_ID configurado no existe o ya fue eliminado. Verifica el ID del producto en Stripe.',
  },
  'missing-checkout-url': {
    title: 'Stripe no devolvió URL de checkout',
    description:
      'La sesión se creó con un error inesperado. Reintenta y valida la configuración de Stripe en el proyecto.',
  },
  'checkout-error': {
    title: 'No se pudo iniciar Stripe Checkout',
    description:
      'Hubo un error al crear la sesión de pago. Reintenta y revisa las variables STRIPE_* del entorno.',
  },
};

function SubscriptionCancelledContent() {
  const searchParams = useSearchParams();
  const reason = searchParams.get('reason') || 'checkout-error';
  const errorDetails = reasonCopy[reason] || reasonCopy['checkout-error'];

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-3xl items-center px-6 py-12">
      <section className="relative w-full overflow-hidden rounded-[32px] border border-[color:var(--border-soft)] bg-[linear-gradient(145deg,rgba(12,22,40,0.9),rgba(16,31,56,0.82))] p-8 shadow-[0_36px_90px_-44px_rgba(3,8,20,0.95)]">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(520px_240px_at_50%_0%,rgba(247,192,103,0.16),transparent_68%)]" />

        <div className="relative space-y-6">
          <div className="flex h-16 w-16 items-center justify-center rounded-[24px] border border-[rgba(247,192,103,0.24)] bg-[rgba(86,61,23,0.46)] text-[color:var(--warning)]">
            <CircleAlert className="h-8 w-8" />
          </div>

          <div className="space-y-3">
            <p className="text-[11px] uppercase tracking-[0.16em] text-[color:var(--text-subtle)]">
              Checkout incompleto
            </p>
            <h1 className="text-3xl font-semibold tracking-tight text-[#f4f7ff]">
              No se completó la suscripción.
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-[color:var(--text-muted)] sm:text-[15px]">
              {errorDetails.description}
            </p>
            <p className="text-xs uppercase tracking-[0.14em] text-[color:var(--text-subtle)]">
              Diagnóstico: {errorDetails.title}
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-2xl border border-[color:var(--border-soft)] bg-[rgba(17,29,52,0.76)] px-4 py-2.5 text-sm font-medium text-[#ecf2ff] transition-colors hover:bg-[rgba(24,40,70,0.88)]"
            >
              <ChevronLeft className="h-4 w-4" />
              Volver al inicio
            </Link>
            <form action="/api/billing/checkout" method="POST">
              <input type="hidden" name="source" value="subscription-cancel-page" />
              <button
                type="submit"
                className="inline-flex items-center rounded-2xl border border-[color:var(--border-strong)] bg-[color:var(--accent-strong)] px-4 py-2.5 text-sm font-medium text-[#f6f9ff] transition-colors hover:bg-[color:var(--accent)]"
              >
                Reintentar checkout
              </button>
            </form>
          </div>
        </div>
      </section>
    </main>
  );
}

export default function SubscriptionCancelledPage() {
  return (
    <Suspense fallback={null}>
      <SubscriptionCancelledContent />
    </Suspense>
  );
}

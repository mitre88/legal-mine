'use client';

import { ArrowRight, CreditCard, ShieldCheck, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';

const features = [
  'Suscripción mensual administrada por Stripe Checkout',
  'Cobro seguro con promociones y métodos de pago compatibles',
  'Activación inmediata para flujos continuos de análisis legal',
];

export function SubscriptionCTA() {
  return (
    <section className="relative overflow-hidden rounded-[28px] border border-[color:var(--border-soft)] bg-[linear-gradient(145deg,rgba(13,22,43,0.86),rgba(20,36,66,0.82))] px-6 py-7 shadow-[0_34px_80px_-36px_rgba(4,8,20,0.92)] md:px-8 md:py-8">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(520px_220px_at_88%_12%,rgba(117,160,255,0.22),transparent_70%)]" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-1/2 bg-[linear-gradient(135deg,rgba(103,147,245,0.12),transparent_62%)]" />

      <div className="relative grid gap-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-center">
        <div className="space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-[rgba(151,182,240,0.28)] bg-[rgba(26,45,82,0.58)] px-3 py-1 text-[11px] font-medium text-[#c9dbff]">
            <Sparkles className="h-3.5 w-3.5" />
            Acceso mensual premium
          </div>

          <div className="space-y-2">
            <h2 className="max-w-2xl text-2xl font-semibold tracking-tight text-[#f4f7ff] sm:text-[2rem] sm:leading-[1.08]">
              Activa tu suscripción mensual y mantén LegalMine listo para operación diaria.
            </h2>
            <p className="max-w-2xl text-sm leading-relaxed text-[color:var(--text-muted)] sm:text-[15px]">
              El cobro se realiza dentro de Stripe Checkout, con un flujo aislado del resto de la
              aplicación para mantener la captura de pago clara, segura y sin fricción.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            {features.map((feature) => (
              <div
                key={feature}
                className="rounded-2xl border border-[color:var(--border-soft)] bg-[rgba(15,26,48,0.7)] px-4 py-3 text-sm text-[#d9e5ff]"
              >
                {feature}
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-[26px] border border-[rgba(157,182,231,0.24)] bg-[rgba(10,18,35,0.84)] p-5 shadow-[0_28px_60px_-34px_rgba(5,8,20,0.95)] backdrop-blur-xl">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[11px] uppercase tracking-[0.16em] text-[color:var(--text-subtle)]">
                Suscripción
              </p>
              <h3 className="mt-2 text-xl font-semibold text-[#f3f7ff]">Plan mensual</h3>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[rgba(151,182,240,0.24)] bg-[rgba(28,47,85,0.52)] text-[#bdd2ff]">
              <CreditCard className="h-5 w-5" />
            </div>
          </div>

          <div className="mt-5 space-y-3 rounded-2xl border border-[color:var(--border-soft)] bg-[rgba(17,29,52,0.72)] p-4">
            <div className="flex items-center gap-2 text-sm text-[#e4edff]">
              <ShieldCheck className="h-4 w-4 text-[#8eb2ff]" />
              Checkout seguro en Stripe
            </div>
            <p className="text-sm leading-relaxed text-[color:var(--text-muted)]">
              El plan se resuelve desde tu producto en Stripe y abre una sesión de checkout para la
              suscripción mensual activa.
            </p>
          </div>

          <form action="/api/billing/checkout" method="POST" className="mt-5 space-y-3">
            <input type="hidden" name="source" value="homepage-subscription-cta" />
            <Button type="submit" size="lg" variant="primary" className="w-full justify-center">
              Suscribirme ahora
              <ArrowRight className="h-4 w-4" />
            </Button>
            <p className="text-center text-xs leading-relaxed text-[color:var(--text-subtle)]">
              Si ya existe un precio mensual activo en Stripe para tu producto, el checkout se abre
              de inmediato.
            </p>
          </form>
        </div>
      </div>
    </section>
  );
}

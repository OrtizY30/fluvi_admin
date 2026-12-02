"use client";

import { Check } from "lucide-react";
import React from "react";
import { useUserStore } from "@/store/useUserStore";
import { Badge, cn } from "@/components/ui/fluvi";
import { BRAND_NAME, supportWhatsappLink } from "@/src/config/site";

const SUPPORT_WHATSAPP = supportWhatsappLink(`Hola, quiero información sobre los planes de ${BRAND_NAME}`);

// TODO(diseño): requiere backend — los precios y beneficios de cada plan no vienen de la API.
// Los beneficios son los que ya mostraba esta pantalla; los precios quedan "por definir".
const PLANS = [
  {
    key: "BASIC",
    name: "Emprende",
    tagline: "Perfecto para empezar",
    price: null as string | null,
    features: [
      "Menú digital con pedidos por WhatsApp",
      "Código QR",
      "Panel administrativo",
      "Personalización de colores",
      "Soporte por email",
    ],
    featured: false,
  },
  {
    key: "PREMIUM",
    name: "Premium",
    tagline: "Para negocios que quieren crecer",
    price: null as string | null,
    features: [
      "Todo lo de Emprende",
      "Dominio propio",
      "Varias sucursales",
      "Integración con Google Maps",
    ],
    featured: true,
  },
];

export default function ConfigurationSuscription() {
  const user = useUserStore((state) => state.user);
  const current = user?.subscriptionType;

  return (
    <div className="flex flex-col gap-5">
      {current === "FREE" && (
        <div className="rounded-lg border border-line bg-surface-card p-5">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-lg font-bold text-ink">Estás en la prueba gratuita</p>
            <Badge tone="info">Plan actual</Badge>
          </div>
          <p className="mt-1 text-sm text-ink-secondary">
            Tienes acceso a todas las funciones durante la prueba. Elige un plan para seguir usando Fluvi.
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:max-w-4xl">
        {PLANS.map((plan) => {
          const isCurrent = current === plan.key;
          return (
            <section
              key={plan.key}
              className={cn(
                "flex flex-col rounded-lg border bg-surface-card p-6",
                plan.featured ? "border-2 border-brand-primary shadow-card" : "border-line",
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xl font-extrabold text-ink">{plan.name}</h3>
                {isCurrent ? (
                  <Badge tone="success">Plan actual</Badge>
                ) : plan.featured ? (
                  <Badge tone="brand" dot={false}>
                    Recomendado
                  </Badge>
                ) : null}
              </div>
              <p className="mt-1 text-sm text-ink-secondary">{plan.tagline}</p>

              <p className="mt-5 text-2xl font-extrabold text-ink">
                {plan.price ?? <span className="text-base font-bold text-ink-secondary">Precio por definir</span>}
              </p>

              <ul className="mt-5 flex flex-1 flex-col gap-2.5">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-sm text-ink">
                    <Check className="mt-0.5 size-4 shrink-0 text-success" />
                    {f}
                  </li>
                ))}
              </ul>

              {/* TODO(diseño): requiere backend — no hay flujo de pago/cambio de plan; se contacta a ventas. */}
              <a
                href={SUPPORT_WHATSAPP}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(
                  "mt-6 flex h-11 items-center justify-center rounded-md text-sm font-bold transition-colors",
                  plan.featured
                    ? "bg-brand-primary text-white shadow-card hover:bg-brand-hover"
                    : "border border-line-strong bg-surface-card text-ink hover:bg-surface-muted",
                  isCurrent && "pointer-events-none opacity-45",
                )}
                aria-disabled={isCurrent}
              >
                {isCurrent ? "Tu plan actual" : `Quiero ${plan.name}`}
              </a>
            </section>
          );
        })}
      </div>
    </div>
  );
}

import { BellRing, Package, Sparkles, TrendingUp } from "lucide-react";
import { BRAND_URL, SUPPORT_WHATSAPP } from "@/src/config/site";
import { cn } from "@/components/ui/fluvi";

const BENEFITS = [
  { icon: BellRing, text: "Pedidos dentro de Fluvi, con alerta y estado en tiempo real" },
  { icon: Package, text: "Inventario que se descuenta solo con cada venta" },
  { icon: TrendingUp, text: "Finanzas: ventas por hora, más vendidos y gastos" },
];

/** Link de WhatsApp a ventas para pasar la cuenta a Premium. */
export function upgradeWhatsappUrl(businessName?: string | null): string {
  const name = businessName?.trim() ? ` ${businessName.trim()}` : "";
  const text = `Hola, quiero pasar mi restaurante${name} al plan Premium de Fluvi.`;
  return `https://wa.me/${SUPPORT_WHATSAPP}?text=${encodeURIComponent(text)}`;
}

/** Card "Pásate a Premium": qué incluye y cómo pedirlo (WhatsApp de ventas). */
export default function UpgradeCard({
  businessName,
  className,
  title = "Recibe tus pedidos dentro de Fluvi",
}: {
  businessName?: string | null;
  className?: string;
  title?: string;
}) {
  return (
    <section className={cn("flex flex-col gap-4 rounded-lg border border-line bg-surface-card p-5", className)}>
      <div className="flex items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-brand-soft text-brand-primary">
          <Sparkles className="size-5" strokeWidth={2} aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="text-xs font-bold uppercase tracking-[0.08em] text-brand-primary">Plan Premium</p>
          <h3 className="text-lg font-bold leading-6 text-ink">{title}</h3>
        </div>
      </div>
      <ul className="flex flex-col gap-2.5">
        {BENEFITS.map(({ icon: Icon, text }) => (
          <li key={text} className="flex items-start gap-2.5 text-sm text-ink">
            <Icon className="mt-0.5 size-4 shrink-0 text-ink-secondary" strokeWidth={2} aria-hidden="true" />
            {text}
          </li>
        ))}
      </ul>
      <div className="mt-auto flex flex-wrap gap-2">
        <a
          href={upgradeWhatsappUrl(businessName)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-11 items-center justify-center rounded-md bg-brand-primary px-4 text-sm font-bold text-white shadow-card transition-colors hover:bg-brand-hover focus-visible:shadow-focus focus-visible:outline-none"
        >
          Quiero Premium
        </a>
        <a
          href={`${BRAND_URL}/#planes`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-11 items-center justify-center rounded-md border border-line-strong bg-surface-card px-4 text-sm font-bold text-ink transition-colors hover:bg-surface-muted focus-visible:shadow-focus focus-visible:outline-none"
        >
          Ver planes
        </a>
      </div>
    </section>
  );
}

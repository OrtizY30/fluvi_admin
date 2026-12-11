import Link from "next/link";
import {
  ChevronRight,
  CreditCard,
  Image as ImageIcon,
  LayoutList,
  MessageCircle,
  Palette,
  QrCode,
  Store,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { Category } from "@/src/schemas";
import { Card, StatCard } from "@/components/ui/fluvi";
import MenuCard from "./MenuCard";
import UpgradeCard from "@/components/plan/UpgradeCard";

const SHORTCUTS: { label: string; description: string; href: string; icon: LucideIcon }[] = [
  { label: "Productos y categorías", description: "Precios, fotos y disponibilidad", href: "/admin/productos", icon: LayoutList },
  { label: "Apariencia del menú", description: "Colores, logo y portada", href: "/admin/setting-theme", icon: Palette },
  { label: "Banner promocional", description: "Promoción al abrir el menú", href: "/admin/banner", icon: ImageIcon },
  { label: "Métodos de pago", description: "Los que ve tu cliente al pedir", href: "/admin/pedidos", icon: CreditCard },
  { label: "Tiendas", description: "Dirección y WhatsApp de pedidos", href: "/admin/tiendas", icon: Store },
  { label: "Código QR", description: "Para mesas, volantes y redes", href: "/admin/qr-code", icon: QrCode },
];

type Branch = { name?: string | null; phone?: string | null };

/**
 * Inicio para planes sin pedidos en línea: los pedidos llegan por WhatsApp, así que no hay
 * ventas ni pedidos que mostrar. Se enfoca en el menú, accesos rápidos y el paso a Premium.
 */
export default function BasicHome({
  categories,
  menuUrl,
  businessName,
  branches,
}: {
  categories: Category[];
  menuUrl: string;
  businessName?: string | null;
  branches: Branch[];
}) {
  const products = categories.flatMap((c) => c.products ?? []);
  const hidden = products.filter((p) => p.isAvailable === false).length;
  const withoutPhoto = products.filter((p) => !p.image).length;
  const whatsapp = branches.find((b) => b.phone?.trim())?.phone?.trim() ?? null;

  return (
    <>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Categorías" value={categories.length} />
        <StatCard label="Productos" value={products.length} />
        <StatCard label="Ocultos en el menú" value={hidden} tone={hidden > 0 ? "warning" : "default"} />
        <StatCard
          label="Sin foto"
          value={withoutPhoto}
          tone={withoutPhoto > 0 ? "warning" : "default"}
          footer={withoutPhoto > 0 ? "Los platos con foto se piden más" : undefined}
        />
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <Card title="Accesos rápidos" description="Lo que más se usa para mantener tu menú al día.">
          <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {SHORTCUTS.map(({ label, description, href, icon: Icon }) => (
              <li key={href}>
                <Link
                  href={href}
                  className="flex items-center gap-3 rounded-md border border-line p-3 transition-colors hover:bg-surface-muted focus-visible:shadow-focus focus-visible:outline-none"
                >
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-sm bg-surface-muted text-ink-secondary">
                    <Icon className="size-[18px]" strokeWidth={2} aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-bold text-ink">{label}</span>
                    <span className="block truncate text-xs text-ink-secondary">{description}</span>
                  </span>
                  <ChevronRight className="size-4 shrink-0 text-ink-secondary" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </Card>
        <MenuCard menuUrl={menuUrl} />
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <Card title="Así te llegan los pedidos">
          <div className="flex items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-success-soft text-success">
              <MessageCircle className="size-5" strokeWidth={2} aria-hidden="true" />
            </span>
            <div className="min-w-0 text-sm text-ink">
              <p>
                Tus clientes arman el pedido en el menú y lo envían por WhatsApp
                {whatsapp ? (
                  <>
                    {" "}al <span className="font-bold">{whatsapp}</span>
                  </>
                ) : null}
                , con productos, total, dirección y método de pago.
              </p>
              <Link href="/admin/tiendas" className="mt-2 inline-block text-sm font-bold text-brand-primary hover:underline">
                Cambiar el número de pedidos
              </Link>
            </div>
          </div>
        </Card>
        <UpgradeCard businessName={businessName} />
      </div>
    </>
  );
}

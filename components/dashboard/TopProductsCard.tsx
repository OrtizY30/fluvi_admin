import Image from "next/image";
import { Trophy, UtensilsCrossed } from "lucide-react";
import { Card } from "@/components/ui/fluvi";
import { getTodayTopProducts } from "./data";
import { EmptyState, SectionError } from "./Skeletons";

const CLOUDINARY = "https://res.cloudinary.com/";

export default async function TopProductsCard() {
  const products = await getTodayTopProducts();
  const max = Math.max(1, ...(products ?? []).map((p) => p.quantity));

  return (
    <Card title="Más vendidos hoy" className="h-full">
      {products === null ? (
        <SectionError message="No pudimos cargar los más vendidos." />
      ) : products.length === 0 ? (
        <EmptyState
          icon={<Trophy className="size-5" aria-hidden="true" />}
          title="Aún no hay ventas hoy"
          text="Aquí verás tus productos estrella del día."
        />
      ) : (
        <ul className="flex flex-col gap-3.5">
          {products.map((p) => (
            <li key={p.key} className="flex items-center gap-3">
              {p.image?.startsWith(CLOUDINARY) ? (
                <Image
                  src={p.image}
                  alt=""
                  width={40}
                  height={40}
                  className="size-10 shrink-0 rounded-sm object-cover"
                />
              ) : (
                <span className="flex size-10 shrink-0 items-center justify-center rounded-sm bg-surface-muted text-ink-secondary">
                  <UtensilsCrossed className="size-4" aria-hidden="true" />
                </span>
              )}
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="truncate text-sm font-bold text-ink">{p.name}</span>
                  <span className="shrink-0 text-xs text-ink-secondary tabular-nums">
                    {p.quantity} {p.quantity === 1 ? "vendido" : "vendidos"}
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-surface-muted">
                  <div
                    className="h-full rounded-full bg-brand-primary"
                    style={{ width: `${(p.quantity / max) * 100}%` }}
                  />
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

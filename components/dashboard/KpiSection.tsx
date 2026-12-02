import Link from "next/link";
import { TrendingDown, TrendingUp } from "lucide-react";
import { StatCard, cn } from "@/components/ui/fluvi";
import type { Category } from "@/src/schemas";
import { getTodaySummary } from "./data";
import { formatMoney } from "./format";

function Variation({ current, previous }: { current: number; previous: number }) {
  if (previous <= 0) return <span>Sin ventas ayer para comparar</span>;
  const pct = ((current - previous) / previous) * 100;
  const up = pct >= 0;
  const Icon = up ? TrendingUp : TrendingDown;
  return (
    <span className="inline-flex items-center gap-1">
      <span className={cn("inline-flex items-center gap-0.5 font-bold", up ? "text-success" : "text-danger")}>
        <Icon className="size-3.5" aria-hidden="true" />
        {up ? "+" : ""}
        {pct.toFixed(0)}%
      </span>
      vs. ayer
    </span>
  );
}

export default async function KpiSection({ country, categories }: { country: string; categories: Category[] }) {
  const summary = await getTodaySummary();

  const outOfStock = categories.reduce(
    (acc, cat) => acc + (cat.products ?? []).filter((p) => p.isAvailable === false).length,
    0,
  );

  const unavailable = <span className="text-danger">No disponible</span>;
  const ordersCount = summary?.orders.length ?? 0;

  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard
        label="Ventas de hoy"
        value={summary ? formatMoney(summary.revenue, country) : "—"}
        footer={summary ? <Variation current={summary.revenue} previous={summary.prevRevenue} /> : unavailable}
      />
      <StatCard
        label="Pedidos de hoy"
        value={summary ? ordersCount : "—"}
        // TODO(diseño): requiere backend — variación de pedidos vs. ayer (el resumen solo trae ingresos del periodo anterior).
        footer={summary ? "Confirmados y entregados" : unavailable}
      />
      <StatCard
        label="Ticket promedio"
        value={summary && ordersCount > 0 ? formatMoney(Math.round(summary.revenue / ordersCount), country) : "—"}
        footer={summary ? (ordersCount > 0 ? "Por pedido, hoy" : "Aún sin pedidos hoy") : unavailable}
      />
      <StatCard
        // TODO(diseño): el diseño pide "Productos agotados" (isStockEmpty), pero ese dato solo
        // lo calcula el endpoint público del menú. Mientras tanto mostramos los marcados como no disponibles.
        label="Productos no disponibles"
        value={outOfStock}
        tone={outOfStock > 0 ? "warning" : "default"}
        footer={
          <Link href="/admin/productos" className="font-bold text-brand-primary hover:underline">
            Ver productos →
          </Link>
        }
      />
    </div>
  );
}

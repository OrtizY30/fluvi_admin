"use client";

import { useMemo, useState, useTransition } from "react";
import { BarChart3 } from "lucide-react";
import { Card, cn } from "@/components/ui/fluvi";
import { getFinanceSummary } from "@/actions/finances/finances-actions";
import { parseSummary, type SummaryOrder } from "./summary";
import { formatCompactMoney, formatMoney } from "./format";
import { EmptyState, SectionError, SkeletonBlock } from "./Skeletons";

type RangeKey = "hoy" | "semana" | "mes";

const RANGES: { key: RangeKey; label: string; empty: string }[] = [
  { key: "hoy", label: "Hoy", empty: "Aún no hay ventas hoy" },
  { key: "semana", label: "7 días", empty: "Sin ventas en los últimos 7 días" },
  { key: "mes", label: "30 días", empty: "Sin ventas en los últimos 30 días" },
];

type Bucket = { hour: number; amount: number; count: number };

/** Agrupa pedidos por hora local del navegador; eje de 11h a 22h ampliado si hay ventas fuera. */
function bucketByHour(orders: SummaryOrder[]): Bucket[] {
  const map = new Map<number, Bucket>();
  for (const o of orders) {
    const d = new Date(o.createdAt);
    if (Number.isNaN(d.getTime())) continue;
    const h = d.getHours();
    const b = map.get(h) ?? { hour: h, amount: 0, count: 0 };
    b.amount += o.total;
    b.count += 1;
    map.set(h, b);
  }
  const hours = [...map.keys()];
  const from = Math.min(11, ...hours);
  const to = Math.max(22, ...hours);
  const out: Bucket[] = [];
  for (let h = from; h <= to; h++) out.push(map.get(h) ?? { hour: h, amount: 0, count: 0 });
  return out;
}

/** Máximo "redondo" del eje y paso para 4 divisiones. */
function niceScale(max: number): { top: number; step: number } {
  if (max <= 0) return { top: 4, step: 1 };
  const rawStep = max / 4;
  const pow = 10 ** Math.floor(Math.log10(rawStep));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * pow).find((s) => s >= rawStep) ?? 10 * pow;
  return { top: step * 4, step };
}

export default function SalesByHourChart({
  initialOrders,
  country,
}: {
  initialOrders: SummaryOrder[] | null;
  country: string;
}) {
  const [range, setRange] = useState<RangeKey>("hoy");
  const [cache, setCache] = useState<Partial<Record<RangeKey, SummaryOrder[] | null>>>({ hoy: initialOrders });
  const [hovered, setHovered] = useState<number | null>(null);
  const [isPending, startTransition] = useTransition();

  const orders = cache[range];
  const loaded = range in cache;

  const changeRange = (next: RangeKey) => {
    setRange(next);
    setHovered(null);
    if (next in cache) return;
    startTransition(async () => {
      try {
        const json = await getFinanceSummary(next);
        const parsed = parseSummary(json).orders;
        setCache((prev) => ({ ...prev, [next]: parsed }));
      } catch {
        setCache((prev) => ({ ...prev, [next]: null }));
      }
    });
  };

  const buckets = useMemo(() => (orders ? bucketByHour(orders) : []), [orders]);
  const max = Math.max(0, ...buckets.map((b) => b.amount));
  const { top, step } = niceScale(max);
  const ticks = [0, 1, 2, 3, 4].map((i) => i * step);
  const rangeInfo = RANGES.find((r) => r.key === range)!;

  return (
    <Card
      title="Ventas por hora"
      description={range === "hoy" ? "Pedidos confirmados de hoy" : `Suma por hora · ${rangeInfo.label.toLowerCase()}`}
      className="h-full"
      actions={
        <div role="radiogroup" aria-label="Periodo" className="flex rounded-md bg-surface-muted p-1">
          {RANGES.map((r) => (
            <button
              key={r.key}
              type="button"
              role="radio"
              aria-checked={range === r.key}
              onClick={() => changeRange(r.key)}
              className={cn(
                "cursor-pointer rounded-sm px-2.5 py-1 text-xs font-bold transition-colors",
                range === r.key ? "bg-surface-card text-ink shadow-soft" : "text-ink-secondary hover:text-ink",
              )}
            >
              {r.label}
            </button>
          ))}
        </div>
      }
    >
      {!loaded || (isPending && !orders) ? (
        <SkeletonBlock className="h-56 w-full" />
      ) : orders === null ? (
        <SectionError message="No pudimos cargar las ventas." />
      ) : max <= 0 ? (
        <EmptyState
          icon={<BarChart3 className="size-5" aria-hidden="true" />}
          title={rangeInfo.empty}
          text="Cuando confirmes pedidos verás aquí en qué horas vendes más."
        />
      ) : (
        <div className="flex gap-2 pt-4" onMouseLeave={() => setHovered(null)}>
          {/* Eje Y */}
          <div className="relative h-56 w-11 shrink-0 text-right text-[11px] text-ink-secondary">
            {ticks.map((t) => (
              <span
                key={t}
                className="absolute right-0 -translate-y-1/2 tabular-nums"
                style={{ bottom: `${(t / top) * 100}%` }}
              >
                {formatCompactMoney(t)}
              </span>
            ))}
          </div>

          <div className="min-w-0 flex-1">
            {/* Área de trazado */}
            <div className="relative h-56">
              {ticks.map((t) => (
                <div
                  key={t}
                  aria-hidden="true"
                  className={cn("absolute inset-x-0 border-t", t === 0 ? "border-line-strong" : "border-line")}
                  style={{ bottom: `${(t / top) * 100}%` }}
                />
              ))}
              <div className="absolute inset-0 flex items-end">
                {buckets.map((b, i) => {
                  const active = hovered === i;
                  return (
                    <button
                      key={b.hour}
                      type="button"
                      aria-label={`${b.hour}h: ${formatMoney(b.amount, country)}, ${b.count} pedidos`}
                      onMouseEnter={() => setHovered(i)}
                      onFocus={() => setHovered(i)}
                      onBlur={() => setHovered(null)}
                      className="relative flex h-full flex-1 cursor-default items-end justify-center px-px focus-visible:outline-none"
                    >
                      {b.amount > 0 && (
                        <span
                          className={cn(
                            "block w-full max-w-4 rounded-t-[4px] bg-brand-primary transition-opacity",
                            hovered !== null && !active && "opacity-50",
                          )}
                          style={{ height: `${Math.max((b.amount / top) * 100, 1)}%` }}
                        />
                      )}
                      {active && (
                        <span
                          role="tooltip"
                          className="pointer-events-none absolute left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-sm bg-ink px-2.5 py-1.5 text-left text-white shadow-overlay"
                          style={{ bottom: `calc(${(b.amount / top) * 100}% + 8px)` }}
                        >
                          <span className="block text-[11px] text-white/70">
                            {b.hour}:00 – {b.hour + 1}:00
                          </span>
                          <span className="block text-sm font-bold">{formatMoney(b.amount, country)}</span>
                          <span className="block text-[11px] text-white/70">
                            {b.count} {b.count === 1 ? "pedido" : "pedidos"}
                          </span>
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
            {/* Eje X */}
            <div className="mt-2 flex text-[11px] text-ink-secondary">
              {buckets.map((b, i) => (
                <span key={b.hour} className="flex-1 text-center tabular-nums">
                  {buckets.length > 14 && i % 2 === 1 ? "" : `${b.hour}h`}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
    </Card>
  );
}

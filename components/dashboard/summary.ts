/** Forma mínima de `GET /finances/summary` que usa el dashboard. */
export type SummaryOrder = { id: number; total: number; createdAt: string };

export type DashboardSummary = {
  revenue: number;
  prevRevenue: number;
  orders: SummaryOrder[];
};

export function parseSummary(json: unknown): DashboardSummary {
  if (!json || typeof json !== "object") throw new Error("Resumen financiero no disponible");
  const raw = json as {
    summary?: { revenue?: unknown; prevPeriod?: { revenue?: unknown } };
    orders?: unknown;
  };
  const orders = Array.isArray(raw.orders)
    ? (raw.orders as Array<Record<string, unknown>>)
        .filter((o) => typeof o?.createdAt === "string")
        .map((o) => ({
          id: Number(o.id),
          total: Number(o.total) || 0,
          createdAt: o.createdAt as string,
        }))
    : [];
  return {
    revenue: Number(raw.summary?.revenue) || 0,
    prevRevenue: Number(raw.summary?.prevPeriod?.revenue) || 0,
    orders,
  };
}

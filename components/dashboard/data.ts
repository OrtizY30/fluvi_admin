import "server-only";

import { cache } from "react";
import { unstable_rethrow } from "next/navigation";
import { getFinanceSummary, getTopProducts } from "@/actions/finances/finances-actions";
import { getOrders } from "@/actions/orders/order-actions";
import { getIngredients } from "@/actions/inventory/ingredients-actions";
import type { Order } from "@/src/schemas";
import { parseSummary, type DashboardSummary } from "./summary";

/**
 * Lecturas del dashboard. Solo envuelven actions existentes (sin endpoints nuevos)
 * y aíslan errores: cada sección recibe `null` si su dato falla, sin romper la página.
 */
async function safe<T>(fn: () => Promise<T>): Promise<T | null> {
  try {
    return await fn();
  } catch (error) {
    unstable_rethrow(error); // conserva redirect por sesión expirada (apiFetch → 401)
    console.error("Dashboard: error al cargar sección", error);
    return null;
  }
}

/** Resumen financiero de hoy (compartido por KPIs y gráfica en el mismo render). */
export const getTodaySummary = cache(
  async (): Promise<DashboardSummary | null> =>
    safe(async () => parseSummary(await getFinanceSummary("hoy"))),
);

export type TopProduct = { key: string; name: string; image: string | null; quantity: number };

export const getTodayTopProducts = cache(
  async (): Promise<TopProduct[] | null> =>
    safe(async () => {
      const list = await getTopProducts("hoy");
      return (list as Array<Record<string, unknown>>)
        .map((item, idx) => ({
          key: String(item.id ?? `${item.name}-${idx}`),
          name: String(item.name ?? "Producto"),
          image: typeof item.image === "string" && item.image ? item.image : null,
          quantity: Number(item.quantity) || 0,
        }))
        .filter((p) => p.quantity > 0)
        .sort((a, b) => b.quantity - a.quantity)
        .slice(0, 5);
    }),
);

export const getActiveOrders = cache(
  async (): Promise<Order[] | null> =>
    safe(async () => {
      const res = await getOrders({ view: "active" });
      if ("error" in res) throw new Error(res.error);
      return res.orders;
    }),
);

export type IngredientAlert = {
  id: number;
  name: string;
  stock: number;
  minStock: number;
  unit: string;
  level: "out" | "low";
};

export const getInventoryAlerts = cache(
  async (): Promise<IngredientAlert[] | null> =>
    safe(async () => {
      const list = (await getIngredients()) as Array<Record<string, unknown>>;
      const alerts: IngredientAlert[] = [];
      for (const ing of list) {
        const stock = Number(ing.stock) || 0;
        const minStock = Number(ing.minStock) || 0;
        const level = stock <= 0 ? "out" : minStock > 0 && stock <= minStock ? "low" : null;
        if (!level) continue;
        alerts.push({
          id: Number(ing.id),
          name: String(ing.name ?? "Insumo"),
          stock,
          minStock,
          unit: String(ing.unit ?? ""),
          level,
        });
      }
      return alerts.sort((a, b) =>
        a.level === b.level ? a.stock - b.stock : a.level === "out" ? -1 : 1,
      );
    }),
);

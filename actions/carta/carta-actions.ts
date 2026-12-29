"use server";

import { apiFetch, getApiErrorMessage, readJsonSafe } from "@/src/lib/api";

/** Nota, foto o visibilidad en la carta de una sección (categoría). */
export async function updateCategoryCarta(
  categoryId: number,
  field: "note" | "hideInCarta" | "image",
  value: string | boolean | null
): Promise<{ ok: boolean; error?: string }> {
  const req = await apiFetch(`/categories/${categoryId}/field`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ field, value }),
  });
  if (req.ok) return { ok: true };
  const json = await readJsonSafe(req);
  return { ok: false, error: getApiErrorMessage(json, "No pudimos guardar el cambio de la sección.") };
}

export type CartaStats = {
  days: number;
  totals: { opens: number; downloads: number; shares: number };
  series: { date: string; opens: number; downloads: number; shares: number }[];
};

/** Uso de la carta en los últimos días. `locked` = el plan no incluye estadísticas. */
export async function getCartaStats(days = 30): Promise<{ stats: CartaStats | null; locked: boolean }> {
  const req = await apiFetch(`/business/carta-stats?days=${days}`, { cache: "no-store" });
  if (req.status === 403) return { stats: null, locked: true };
  if (!req.ok) return { stats: null, locked: false };
  const json = (await readJsonSafe(req)) as CartaStats | null;
  return { stats: json, locked: false };
}

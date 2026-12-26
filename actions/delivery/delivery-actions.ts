"use server";

import { revalidatePath } from "next/cache";
import { apiFetch, getApiErrorMessage, readJsonSafe } from "@/src/lib/api";
import type { DeliveryConfig } from "@/src/schemas";

type Result = { ok: true; message: string } | { ok: false; error: string };

/** Guarda la configuración del domicilio por distancia. */
export async function saveDeliveryConfig(config: DeliveryConfig): Promise<Result> {
  const res = await apiFetch("/business/delivery", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(config),
  });
  const json = await readJsonSafe(res);
  if (!res.ok) return { ok: false, error: getApiErrorMessage(json, "No pudimos guardar la configuración del domicilio.") };
  revalidatePath("/admin/pedidos");
  return { ok: true, message: typeof json === "string" ? json : "Configuración guardada." };
}

/** Guarda (o quita, con null) la ubicación de una tienda para calcular el domicilio. */
export async function saveBranchLocation(
  branchId: number,
  location: { latitude: number; longitude: number } | null
): Promise<Result> {
  const res = await apiFetch(`/business/branch/${branchId}/location`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(location ?? { latitude: null, longitude: null }),
  });
  const json = await readJsonSafe(res);
  if (!res.ok) return { ok: false, error: getApiErrorMessage(json, "No pudimos guardar la ubicación de la tienda.") };
  revalidatePath("/admin/tiendas");
  revalidatePath("/admin/pedidos");
  return { ok: true, message: typeof json === "string" ? json : "Ubicación guardada." };
}

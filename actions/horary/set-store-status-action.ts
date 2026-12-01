"use server";

import { apiFetch, getApiErrorMessage, readJsonSafe } from "@/src/lib/api";
import { SuccessSchema } from "@/src/schemas";

export type SetStoreStatusResult = {
  error: string;
  success: string;
  isOpen?: boolean;
};

export async function setStoreStatus(
  isOpen: boolean
): Promise<SetStoreStatusResult> {
  const req = await apiFetch("/business/status", {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ isOpen }),
  });

  const json = await readJsonSafe(req);

  if (!req.ok) {
    return {
      error: getApiErrorMessage(
        json,
        "No se pudo actualizar el estado de la tienda"
      ),
      success: "",
    };
  }

  const parsed = SuccessSchema.safeParse(json);
  const success = parsed.success
    ? parsed.data
    : isOpen
      ? "Tienda abierta"
      : "Tienda cerrada";

  return {
    error: "",
    success,
    isOpen,
  };
}

"use server";

import { apiFetch, getApiErrorMessage, readJsonSafe } from "@/src/lib/api";
import { SuccessSchema } from "@/src/schemas";

type ActionStateType = {
  errors: string[];
  success: string;
};

export async function toogleAvailabilityProduct(
  productId: number,
  prevState: ActionStateType
) {
  const req = await apiFetch(`/products/${productId}/toggle-availability`, {
    method: "PATCH",
  });

  const json = await readJsonSafe(req);

  if (!req.ok) {
    return {
      errors: [
        getApiErrorMessage(json, "Error al cambiar la disponibilidad del producto"),
      ],
      success: "",
    };
  }

  const success = SuccessSchema.parse(json);

  return {
    errors: [],
    success,
  };
}

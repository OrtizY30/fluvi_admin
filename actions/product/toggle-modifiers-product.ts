"use server";

import { apiFetch, getApiErrorMessage, readJsonSafe } from "@/src/lib/api";
import { SuccessSchema } from "@/src/schemas";

type ActionStateType = {
  errors: string[];
  success: string;
};

export async function toggleModifierGroup(
  productId: number,
  modifierGroupId: number,
  prevState: ActionStateType
): Promise<ActionStateType> {
  const req = await apiFetch(`/products/${productId}/modifiers`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      modifierGroupId,
    }),
  });

  const json = await readJsonSafe(req);

  if (!req.ok) {
    return {
      ...prevState,
      errors: [
        getApiErrorMessage(json, "Error al actualizar modificadores del producto"),
      ],
      success: "",
    };
  }

  const success = SuccessSchema.parse(json);

  return {
    ...prevState,
    errors: [],
    success,
  };
}

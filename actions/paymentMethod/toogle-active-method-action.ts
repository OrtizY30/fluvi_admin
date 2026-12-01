"use server";

import { apiFetch, getApiErrorMessage, readJsonSafe } from "@/src/lib/api";
import { SuccessSchema } from "@/src/schemas";

type ActionStateType = {
  errors: string[];
  success: string;
};

export async function toogleActiveMethod(
  methodId: number,
  prevState: ActionStateType
): Promise<ActionStateType> {
  const req = await apiFetch(`/business/payment-method/${methodId}/toggle`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
  });

  const json = await readJsonSafe(req);

  if (!req.ok) {
    return {
      ...prevState,
      errors: [
        getApiErrorMessage(json, "Error al actualizar el método de pago"),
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

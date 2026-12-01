"use server";

import { apiFetch, getApiErrorMessage, readJsonSafe } from "@/src/lib/api";
import { Methods, SuccessSchema } from "@/src/schemas";

type ActionStateType = {
  errors: string[];
  success: string;
};

export async function deleteMethod(
  methodId: Methods["id"],
  prevState: ActionStateType
): Promise<ActionStateType> {
  const req = await apiFetch(`/business/payment-method/${methodId}`, {
    method: "DELETE",
  });
  const json = await readJsonSafe(req);
  if (!req.ok) {
    return {
      errors: [getApiErrorMessage(json, "Error al eliminar el método de pago")],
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

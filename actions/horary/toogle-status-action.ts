"use server";

import { apiFetch, getApiErrorMessage, readJsonSafe } from "@/src/lib/api";
import { SuccessSchema } from "@/src/schemas";

type ActionStateType = {
  errors: string[];
  success: string;
};

export async function toogleStatus(
  prevState: ActionStateType
): Promise<ActionStateType> {
  const req = await apiFetch("/business/open-close", {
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
        getApiErrorMessage(json, "No se pudo cambiar el estado de la tienda"),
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

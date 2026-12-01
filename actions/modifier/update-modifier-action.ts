"use server";

import { apiFetch, getApiErrorMessage, readJsonSafe } from "@/src/lib/api";
import { Modifier, SuccessSchema } from "@/src/schemas";

type ActionStateType = {
  errors: string[];
  success: string;
};

export async function updateModifier(
  id: Modifier["id"],
  prevState: ActionStateType,
  data: Partial<Modifier>
): Promise<ActionStateType> {
  const req = await apiFetch(`/modifiers/${id}/field`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  const json = await readJsonSafe(req);

  if (!req.ok) {
    return {
      errors: [getApiErrorMessage(json, "Error al actualizar la opción")],
      success: "",
    };
  }

  const success = SuccessSchema.parse(json);

  return {
    errors: [],
    success,
  };
}

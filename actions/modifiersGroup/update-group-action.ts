"use server";

import { apiFetch, getApiErrorMessage, readJsonSafe } from "@/src/lib/api";
import { ModifierGroup, SuccessSchema } from "@/src/schemas";

type ActionStateType = {
  errors: string[];
  success: string;
};

export async function updateModifierGroup(
  id: ModifierGroup["id"],
  prevState: ActionStateType,
  data: Partial<ModifierGroup>
): Promise<ActionStateType> {
  const req = await apiFetch(`/modifiersGroup/${id}/field`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  const json = await readJsonSafe(req);

  if (!req.ok) {
    return {
      errors: [getApiErrorMessage(json, "Error al actualizar el grupo")],
      success: "",
    };
  }

  const success = SuccessSchema.parse(json);

  return {
    errors: [],
    success,
  };
}

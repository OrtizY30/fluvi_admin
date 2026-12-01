"use server";

import { apiFetch, getApiErrorMessage, readJsonSafe } from "@/src/lib/api";
import { Modifier, SuccessSchema } from "@/src/schemas";

type ActionStateType = {
  errors: string[];
  success: string;
};

export async function deleteModifier(
  modifierId: Modifier["id"],
  prevState: ActionStateType
): Promise<ActionStateType> {
  const req = await apiFetch(`/modifiers/${modifierId}`, {
    method: "DELETE",
  });
  const json = await readJsonSafe(req);
  if (!req.ok) {
    return {
      errors: [getApiErrorMessage(json, "Error al eliminar la opción")],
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

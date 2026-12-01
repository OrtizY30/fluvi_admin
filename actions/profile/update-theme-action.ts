"use server";

import { apiFetch, getApiErrorMessage, readJsonSafe } from "@/src/lib/api";
import { SuccessSchema, Theme } from "@/src/schemas";

type ActionStateType = {
  errors: string[];
  success: string;
};

export async function updateTheme(
  themeId: number,
  prevState: ActionStateType,
  data: Partial<Theme>
): Promise<ActionStateType> {
  const req = await apiFetch(`/theme/${themeId}/field`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  const json = await readJsonSafe(req);

  if (!req.ok) {
    return {
      errors: [getApiErrorMessage(json, "Error al actualizar el tema")],
      success: "",
    };
  }

  const success = SuccessSchema.parse(json);

  return {
    errors: [],
    success,
  };
}

"use server";

import { apiFetch, getApiErrorMessage, readJsonSafe } from "@/src/lib/api";
import { ModifierGroup, SuccessSchema } from "@/src/schemas";
import { revalidatePath } from "next/cache";

type ActionStateType = {
  errors: string[];
  success: string;
};

export async function createModifier(
  modifiersGrouptId: ModifierGroup["id"],
  prevState: ActionStateType
): Promise<ActionStateType> {
  const req = await apiFetch(`/modifiers/${modifiersGrouptId}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
  });

  const json = await readJsonSafe(req);

  if (!req.ok) {
    return {
      ...prevState,
      errors: [getApiErrorMessage(json, "Error al crear la opción")],
      success: "",
    };
  }

  revalidatePath("/admin/productos");
  const success = SuccessSchema.parse(json);

  return {
    ...prevState,
    errors: [],
    success,
  };
}

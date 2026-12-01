"use server";

import { apiFetch, getApiErrorMessage, readJsonSafe } from "@/src/lib/api";
import { SuccessSchema } from "@/src/schemas";
import { revalidatePath } from "next/cache";

type ActionStateType = {
  errors: string[];
  success: string;
};

export async function createVariant(
  variantGroupId: number,
  prevState: ActionStateType
): Promise<ActionStateType> {
  const req = await apiFetch(`/variants/${variantGroupId}/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
  });

  const json = await readJsonSafe(req);

  if (!req.ok) {
    return {
      ...prevState,
      errors: [getApiErrorMessage(json, "Error al crear la variante")],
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

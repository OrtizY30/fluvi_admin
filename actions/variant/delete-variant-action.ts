"use server";

import { apiFetch, getApiErrorMessage, readJsonSafe } from "@/src/lib/api";
import { SuccessSchema, Variant } from "@/src/schemas";
import { revalidatePath } from "next/cache";

type ActionStateType = {
  errors: string[];
  success: string;
};

export async function deleteVariant(
  variantId: Variant["id"],
  prevState: ActionStateType
): Promise<ActionStateType> {
  const req = await apiFetch(`/variants/${variantId}`, {
    method: "DELETE",
  });
  const json = await readJsonSafe(req);
  if (!req.ok) {
    return {
      errors: [getApiErrorMessage(json, "Error al eliminar la variante")],
      success: "",
    };
  }

  const success = SuccessSchema.parse(json);
  revalidatePath("/admin/productos");

  return {
    ...prevState,
    errors: [],
    success,
  };
}

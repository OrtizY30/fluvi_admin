"use server";

import { apiFetch, getApiErrorMessage, readJsonSafe } from "@/src/lib/api";
import { SuccessSchema } from "@/src/schemas";
import { revalidatePath } from "next/cache";

type ActionStateType = {
  errors: string[];
  success: string;
};

export async function createVariantGroup(
  productId: number,
  prevState: ActionStateType
): Promise<ActionStateType> {
  const req = await apiFetch(`/variantsGroup/${productId}/variantsGroup`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
  });

  const json = await readJsonSafe(req);

  if (!req.ok) {
    return {
      ...prevState,
      errors: [
        getApiErrorMessage(json, "Error al crear el grupo de variantes"),
      ],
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

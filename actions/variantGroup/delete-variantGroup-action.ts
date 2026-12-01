"use server";

import { apiFetch, getApiErrorMessage, readJsonSafe } from "@/src/lib/api";
import { SuccessSchema } from "@/src/schemas";
import { revalidatePath } from "next/cache";

type ActionStateType = {
  errors: string[];
  success: string;
};

export async function deleteVariantGroup(
  prevState: ActionStateType,
  formData: FormData
): Promise<ActionStateType> {
  const variantGroupId = formData.get("variantGroupId") as string;

  const req = await apiFetch(`/variantsGroup/${variantGroupId}`, {
    method: "DELETE",
  });
  const json = await readJsonSafe(req);
  if (!req.ok) {
    return {
      errors: [
        getApiErrorMessage(json, "Error al eliminar el grupo de variantes"),
      ],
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

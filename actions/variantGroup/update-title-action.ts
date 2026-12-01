"use server";

import { apiFetch, getApiErrorMessage, readJsonSafe } from "@/src/lib/api";
import { SuccessSchema, VariantGroup } from "@/src/schemas";

type ActionStateType = {
  errors: string[];
  success: string;
  data: {
    title: string;
  };
};

export async function updateTitleVariantGroup(
  variantGroupId: VariantGroup["id"],
  prevState: ActionStateType,
  formData: FormData
): Promise<ActionStateType> {
  const title = formData.get("title") as string;

  const req = await apiFetch(`/variantsGroup/${variantGroupId}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ title }),
  });
  const json = await readJsonSafe(req);
  if (!req.ok) {
    return {
      errors: [
        getApiErrorMessage(json, "Error al actualizar el título del grupo"),
      ],
      success: "",
      data: {
        title,
      },
    };
  }

  const success = SuccessSchema.parse(json);

  return {
    ...prevState,
    errors: [],
    success,
  };
}

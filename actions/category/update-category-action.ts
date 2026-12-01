"use server";

import { apiFetch, getApiErrorMessage, readJsonSafe } from "@/src/lib/api";
import { DraftCategorySchema, SuccessSchema } from "@/src/schemas";

type ActionStateType = {
  errors: string[];
  success: string;
  data: {
    name: string;
  };
};

export async function updateCategory(
  categoryId: number,
  prevState: ActionStateType,
  formData: FormData
): Promise<ActionStateType> {
  const name = formData.get("name")?.toString() || "";

  const category = DraftCategorySchema.safeParse({
    name,
  });

  if (!category.success) {
    const errors = category.error.errors.map((err) => err.message);
    return {
      errors,
      success: "",
      data: {
        name,
      },
    };
  }

  const req = await apiFetch(`/categories/${categoryId}/field`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      field: "name",
      value: category.data.name,
    }),
  });

  const json = await readJsonSafe(req);

  if (!req.ok) {
    return {
      ...prevState,
      errors: [getApiErrorMessage(json, "Error al actualizar la categoría")],
      success: "",
      data: {
        name,
      },
    };
  }

  const success = SuccessSchema.parse(json);

  return {
    ...prevState,
    errors: [],
    success,
    data: {
      name: "",
    },
  };
}

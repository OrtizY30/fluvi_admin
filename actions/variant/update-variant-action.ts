"use server";

import { apiFetch, getApiErrorMessage, readJsonSafe } from "@/src/lib/api";
import { SuccessSchema } from "@/src/schemas";

type ActionStateType = {
  errors: string[];
  success: string;
  data: {
    name?: string;
    price?: number | null;
    discount?: number | null;
  };
};

export async function updateVariant(
  variantId: number,
  prevState: ActionStateType,
  formData: FormData
): Promise<ActionStateType> {
  const field = formData.get("field")?.toString();
  const value = formData.get("value")?.toString();

  if (!field) {
    return { errors: ["Campo requerido"], success: "", data: prevState.data };
  }

  const req = await apiFetch(`/variants/${variantId}/field`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ field, value }),
  });

  const json = await readJsonSafe(req);

  if (!req.ok) {
    return {
      errors: [getApiErrorMessage(json, "Error al actualizar la variante")],
      success: "",
      data: prevState.data,
    };
  }

  const success = SuccessSchema.parse(json);

  return {
    errors: [],
    success,
    data: prevState.data,
  };
}

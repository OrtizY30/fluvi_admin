"use server";

import { apiFetch, getApiErrorMessage, readJsonSafe } from "@/src/lib/api";
import { SuccessSchema } from "@/src/schemas";
import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";

type ActionStateType = {
  errors: string[];
  success: string;
};

export async function updateCategoryOrder(
  prevState: ActionStateType,
  payload: { id: number; position: number }[]
): Promise<ActionStateType> {
  try {
    const req = await apiFetch("/categories/order", {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ order: payload }),
    });

    const json = await readJsonSafe(req);

    if (!req.ok) {
      return {
        ...prevState,
        errors: [
          getApiErrorMessage(json, "Error al actualizar el orden de categorías"),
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
  } catch (error) {
    unstable_rethrow(error);
    console.error("Error en updateCategoryOrder:", error);
    return {
      ...prevState,
      errors: ["Error al actualizar categorías"],
      success: "",
    };
  }
}

"use server";

import { apiFetch, getApiErrorMessage, readJsonSafe } from "@/src/lib/api";
import { revalidatePath } from "next/cache";

export async function addIngredientToRecipe(data: {
  ingredientId: number;
  quantity: number;
  productId?: number;
  variantId?: number;
  modifierId?: number;
}) {
  const req = await apiFetch("/recipes", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  const json = await readJsonSafe(req);
  if (!req.ok) {
    return {
      error: getApiErrorMessage(
        json,
        "Error al añadir el ingrediente a la receta"
      ),
    };
  }

  revalidatePath("/admin/productos");
  return json as any;
}

export async function deleteRecipeItem(id: number) {
  const req = await apiFetch(`/recipes/${id}`, {
    method: "DELETE",
  });

  const json = await readJsonSafe(req);
  if (!req.ok) {
    return {
      error: getApiErrorMessage(
        json,
        "Error al eliminar el ingrediente de la receta"
      ),
    };
  }

  revalidatePath("/admin/productos");
  return json as any;
}

export async function getRecipeByProduct(productId: number) {
  const req = await apiFetch(`/recipes/product/${productId}`, {
    cache: "no-store",
  });

  if (!req.ok) return [];
  const json = await readJsonSafe(req);
  return Array.isArray(json) ? json : [];
}

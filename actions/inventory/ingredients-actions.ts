"use server";

import { apiFetch, getApiErrorMessage, readJsonSafe } from "@/src/lib/api";
import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";

export async function getIngredients() {
  const req = await apiFetch("/ingredients", {
    next: { tags: ["ingredients"] },
    cache: "no-store",
  });

  if (!req.ok) return [];
  const json = await readJsonSafe(req);
  return Array.isArray(json) ? json : [];
}

export async function createIngredient(formData: FormData) {
  const data = {
    name: formData.get("name")?.toString(),
    unit: formData.get("unit")?.toString(),
    stock: parseFloat(formData.get("stock")?.toString() || "0"),
    minStock: parseFloat(formData.get("minStock")?.toString() || "0"),
    averageCost: parseFloat(formData.get("averageCost")?.toString() || "0"),
    costPrice: parseFloat(formData.get("costPrice")?.toString() || "0"),
    expirationDate: formData.get("expirationDate")?.toString() || null,
  };

  const req = await apiFetch("/ingredients", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  const json = await readJsonSafe(req);
  if (!req.ok) {
    return { error: getApiErrorMessage(json, "No se pudo crear el insumo") };
  }

  revalidatePath("/admin/inventario");
  return json as any;
}

export async function addStock(
  ingredientId: number,
  quantity: number,
  cost: number,
  expirationDate?: string | null
) {
  const req = await apiFetch(`/ingredients/${ingredientId}/add-stock`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ quantity, cost, expirationDate }),
  });

  const json = await readJsonSafe(req);
  if (!req.ok) {
    return { error: getApiErrorMessage(json, "No se pudo agregar stock") };
  }

  revalidatePath("/admin/inventario");
  return json as any;
}

export async function recordWaste(
  ingredientId: number,
  quantity: number,
  reason: string
) {
  const req = await apiFetch(`/ingredients/${ingredientId}/record-waste`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ quantity, reason }),
  });

  const json = await readJsonSafe(req);
  if (!req.ok) {
    return { error: getApiErrorMessage(json, "No se pudo registrar la merma") };
  }

  revalidatePath("/admin/inventario");
  return json as any;
}

export async function getMovements(ingredientId: number) {
  const req = await apiFetch(`/ingredients/${ingredientId}/movements`, {
    cache: "no-store",
  });

  if (!req.ok) return [];
  const json = await readJsonSafe(req);
  return Array.isArray(json) ? json : [];
}

export async function updateIngredient(
  ingredientId: number,
  formData: FormData
) {
  const data = {
    name: formData.get("name")?.toString(),
    unit: formData.get("unit")?.toString(),
    stock: parseFloat(formData.get("stock")?.toString() || "0"),
    minStock: parseFloat(formData.get("minStock")?.toString() || "0"),
    averageCost: parseFloat(formData.get("averageCost")?.toString() || "0"),
    costPrice: parseFloat(formData.get("costPrice")?.toString() || "0"),
    expirationDate: formData.get("expirationDate")?.toString() || null,
  };

  try {
    const req = await apiFetch(`/ingredients/${ingredientId}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    if (!req.ok) {
      const json = await readJsonSafe(req);
      return {
        error: getApiErrorMessage(json, `Error del servidor: ${req.status}`),
      };
    }

    if (req.status === 204) {
      revalidatePath("/admin/inventario");
      return { success: true };
    }

    const json = await readJsonSafe(req);
    revalidatePath("/admin/inventario");
    return json as any;
  } catch (error) {
    unstable_rethrow(error);
    console.error("Critical Update Error:", error);
    return { error: "No se pudo establecer conexión con el servidor" };
  }
}

export async function deleteIngredient(ingredientId: number) {
  const req = await apiFetch(`/ingredients/${ingredientId}`, {
    method: "DELETE",
  });

  if (!req.ok) {
    const json = await readJsonSafe(req);
    return { error: getApiErrorMessage(json, "No se pudo eliminar el insumo") };
  }

  revalidatePath("/admin/inventario");
  return { success: true };
}

export async function bulkImportIngredients(ingredients: any[]) {
  try {
    const req = await apiFetch("/ingredients/bulk", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ ingredients }),
    });

    const json = await readJsonSafe(req);

    if (!req.ok) {
      return {
        error: getApiErrorMessage(json, `Error del servidor: ${req.status}`),
      };
    }

    revalidatePath("/admin/inventario");
    return json as any;
  } catch (error) {
    unstable_rethrow(error);
    console.error("Error en bulkImportIngredients Server Action:", error);
    return { error: "No se pudo conectar con el servidor" };
  }
}

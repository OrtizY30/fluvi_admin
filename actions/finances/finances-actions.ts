"use server";

import { apiFetch, getApiErrorMessage, readJsonSafe } from "@/src/lib/api";
import { revalidatePath } from "next/cache";

export async function getFinanceSummary(
  range: string,
  startDate?: string,
  endDate?: string
) {
  let path = `/finances/summary?range=${range}`;
  if (range === "custom" && startDate && endDate) {
    path += `&startDate=${startDate}&endDate=${endDate}`;
  }

  const req = await apiFetch(path, {
    cache: "no-store",
  });

  if (!req.ok) return null;
  return (await readJsonSafe(req)) as any;
}

export async function getExpenses() {
  const req = await apiFetch("/finances/expenses", {
    cache: "no-store",
  });

  if (!req.ok) return [];
  const json = await readJsonSafe(req);
  return Array.isArray(json) ? json : [];
}

export async function createExpense(data: {
  description: string;
  amount: number;
  category: string;
}) {
  const req = await apiFetch("/finances/expenses", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  const json = await readJsonSafe(req);
  if (!req.ok) {
    return { error: getApiErrorMessage(json, "No se pudo registrar el gasto") };
  }

  revalidatePath("/admin/finanzas");
  return json as any;
}

export async function deleteExpense(expenseId: number) {
  const req = await apiFetch(`/finances/expenses/${expenseId}`, {
    method: "DELETE",
  });

  if (!req.ok) {
    const json = await readJsonSafe(req);
    return { error: getApiErrorMessage(json, "No se pudo eliminar el gasto") };
  }

  revalidatePath("/admin/finanzas");
  return { success: true };
}

export async function getTopProducts(
  range: string,
  startDate?: string,
  endDate?: string
) {
  let path = `/finances/top-products?range=${range}`;
  if (range === "custom" && startDate && endDate) {
    path += `&startDate=${startDate}&endDate=${endDate}`;
  }

  const req = await apiFetch(path, {
    cache: "no-store",
  });

  if (!req.ok) return [];
  const json = await readJsonSafe(req);
  if (!Array.isArray(json)) return [];

  return json.map((item: any) => {
    const resolvedName =
      (typeof item?.product?.name === "string" && item.product.name.trim()) ||
      (typeof item?.name === "string" && item.name.trim()) ||
      (typeof item?.productName === "string" && item.productName.trim()) ||
      "Producto eliminado";

    return {
      ...item,
      id: item?.id ?? item?.productId ?? null,
      name: resolvedName,
      productName:
        (typeof item?.productName === "string" && item.productName.trim()) ||
        resolvedName,
      image: item?.image ?? item?.product?.image ?? null,
    };
  });
}

export async function getPaymentMethods(
  range: string,
  startDate?: string,
  endDate?: string
) {
  let path = `/finances/payment-methods?range=${range}`;
  if (range === "custom" && startDate && endDate) {
    path += `&startDate=${startDate}&endDate=${endDate}`;
  }

  const req = await apiFetch(path, {
    cache: "no-store",
  });

  if (!req.ok) return [];
  const json = await readJsonSafe(req);
  return Array.isArray(json) ? json : [];
}

export async function getInventoryConsumption(
  range: string,
  startDate?: string,
  endDate?: string
) {
  let path = `/finances/inventory-consumption?range=${range}`;
  if (range === "custom" && startDate && endDate) {
    path += `&startDate=${startDate}&endDate=${endDate}`;
  }

  const req = await apiFetch(path, {
    cache: "no-store",
  });

  if (!req.ok) return [];
  const json = await readJsonSafe(req);
  return Array.isArray(json) ? json : [];
}

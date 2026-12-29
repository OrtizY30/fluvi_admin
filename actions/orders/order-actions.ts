"use server";

import { apiAction, type ActionResult } from "@/src/lib/api-action";
import getToken from "@/src/auth/token";
import { Order } from "@/src/schemas";
import { revalidatePath } from "next/cache";
import { API_URL } from "@/src/config/site";

export type MissingStockItem = {
  ingredient: string;
  required: number;
  available: number;
};

export type OrderActionError = {
  error: string;
  missing?: MissingStockItem[];
  preparingAt?: undefined;
  alertSnoozedUntil?: undefined;
};

export type ConfirmOrderResult =
  | {
      message?: string;
      confirmedAt?: string | null;
      error?: undefined;
      missing?: undefined;
    }
  | OrderActionError;

export type UpdateOrderStatusResult =
  | (Partial<Order> & { message?: string; error?: undefined; missing?: undefined })
  | OrderActionError;

export type GetOrdersParams = {
  view?: "active" | "history";
  page?: number;
  limit?: number;
};

export type GetOrdersResult =
  | { orders: Order[]; page: number; hasMore: boolean }
  | { error: string };

export type GetOrderDetailResult = { order: Order } | { error: string };

async function parseErrorResponse(res: Response): Promise<OrderActionError> {
  try {
    const errText = await res.text();
    if (errText) {
      const json = JSON.parse(errText);
      if (json && typeof json === "object") {
        const rawError = json.error ?? json.message ?? "Error inesperado";
        const error =
          typeof rawError === "string" && rawError.trim()
            ? rawError
            : "Error inesperado";
        const result: OrderActionError = { error };
        if (Array.isArray(json.missing)) {
          result.missing = json.missing;
        }
        return result;
      }
    }
  } catch {
    // Respuesta no JSON
  }
  return { error: "Error inesperado" };
}

export async function confirmOrder(orderId: number): Promise<ConfirmOrderResult> {
  try {
    const token = await getToken();
    const url = `${API_URL}/v1/internal/${orderId}/confirm`;

    const res = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (!res.ok) {
      return await parseErrorResponse(res);
    }

    const json = await res.json();
    revalidatePath("/admin/lista-pedidos");
    revalidatePath("/admin/inventario");
    return json;
  } catch (error) {
    console.error("confirmOrder error:", error);
    return { error: "No se pudo conectar con el servidor" };
  }
}

export async function updateOrderStatus(
  orderId: number,
  status: string
): Promise<UpdateOrderStatusResult> {
  try {
    const token = await getToken();
    const url = `${API_URL}/v1/internal/${orderId}/status`;

    const res = await fetch(url, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status }),
    });

    if (!res.ok) {
      return await parseErrorResponse(res);
    }

    const json = await res.json();
    revalidatePath("/admin/lista-pedidos");
    if (status === "CANCELLED") {
      revalidatePath("/admin/inventario");
    }
    return json;
  } catch (error) {
    console.error("updateOrderStatus error:", error);
    return { error: "No se pudo conectar con el servidor" };
  }
}

export async function cancelOrder(
  orderId: number,
  reason?: string
): Promise<UpdateOrderStatusResult> {
  try {
    const token = await getToken();
    const url = `${API_URL}/v1/internal/${orderId}/status`;

    const trimmedReason = reason?.trim().slice(0, 200);
    const body = trimmedReason
      ? { status: "CANCELLED", reason: trimmedReason }
      : { status: "CANCELLED" };

    const res = await fetch(url, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      return await parseErrorResponse(res);
    }

    const json = await res.json();
    revalidatePath("/admin/lista-pedidos");
    revalidatePath("/admin/inventario");
    return json;
  } catch (error) {
    console.error("cancelOrder error:", error);
    return { error: "No se pudo conectar con el servidor" };
  }
}

export async function getOrders({
  view = "active",
  page = 1,
  limit = 50,
}: GetOrdersParams = {}): Promise<GetOrdersResult> {
  try {
    const token = await getToken();
    const params = new URLSearchParams({ view });
    if (view === "history") {
      params.set("page", String(page));
      params.set("limit", String(limit));
    }
    const url = `${API_URL}/v1/internal?${params.toString()}`;

    const res = await fetch(url, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
    });

    if (!res.ok) {
      const parsed = await parseErrorResponse(res);
      return { error: parsed.error };
    }

    const json = await res.json();
    if (json && typeof json === "object" && Array.isArray(json.orders)) {
      return {
        orders: json.orders as Order[],
        page: typeof json.page === "number" ? json.page : page,
        hasMore: Boolean(json.hasMore),
      };
    }

    if (Array.isArray(json)) {
      return {
        orders: json as Order[],
        page: 1,
        hasMore: false,
      };
    }

    return { error: "Error inesperado" };
  } catch (error) {
    console.error("getOrders error:", error);
    return { error: "No se pudo conectar con el servidor" };
  }
}

export async function getOrderDetail(id: number): Promise<GetOrderDetailResult> {
  try {
    const token = await getToken();
    const url = `${API_URL}/v1/internal/${id}`;

    const res = await fetch(url, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
    });

    if (!res.ok) {
      const parsed = await parseErrorResponse(res);
      return { error: parsed.error };
    }

    const json = await res.json();
    if (!json || typeof json !== "object" || typeof json.id !== "number") {
      return { error: "Error inesperado" };
    }

    return { order: json as Order };
  } catch (error) {
    console.error("getOrderDetail error:", error);
    return { error: "No se pudo conectar con el servidor" };
  }
}

/** Campos que devuelve el servidor al posponer la alerta o cambiar el pago. */
export type OrderPatch = Pick<
  Order,
  "id" | "status" | "proofRequestedAt" | "paidAt" | "alertSnoozedUntil"
>;
export type OrderPatchResult = { patch: OrderPatch } | { error: string };

async function patchOrder(path: string, method: "POST" | "PUT", body?: unknown): Promise<OrderPatchResult> {
  try {
    const token = await getToken();
    const res = await fetch(`${API_URL}/v1/internal/${path}`, {
      method,
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify(body ?? {}),
    });
    if (!res.ok) return { error: (await parseErrorResponse(res)).error };
    return { patch: (await res.json()) as OrderPatch };
  } catch (error) {
    console.error("patchOrder error:", error);
    return { error: "No se pudo conectar con el servidor" };
  }
}

export async function snoozeOrderAlert(orderId: number): Promise<OrderPatchResult> {
  return patchOrder(`${orderId}/snooze`, "POST");
}

export async function updateOrderPayment(
  orderId: number,
  action: "requested" | "paid" | "unpaid"
): Promise<OrderPatchResult> {
  return patchOrder(`${orderId}/payment`, "PUT", { action });
}

/** Borra pedidos de prueba y devuelve sus insumos. El servidor acepta hasta 200 por llamada. */
export async function deleteOrders(ids: number[]): Promise<ActionResult<{ ids: number[] }>> {
  const deleted: number[] = [];
  for (let i = 0; i < ids.length; i += 200) {
    const res = await apiAction<{ ids: number[] }>("POST", "/v1/internal/delete", { ids: ids.slice(i, i + 200) });
    if (!res.ok) return deleted.length > 0 ? { ok: true, data: { ids: deleted } } : res;
    deleted.push(...res.data.ids);
  }
  return { ok: true, data: { ids: deleted } };
}

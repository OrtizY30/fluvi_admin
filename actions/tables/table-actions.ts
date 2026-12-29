"use server";

import { apiAction } from "@/src/lib/api-action";
import type { Order } from "@/src/schemas";
import type { DiningTable, OrderLine } from "@/components/tables/types";

type Message = { message: string };

export async function getTables() {
  return apiAction<DiningTable[]>("GET", "/tables");
}

export async function createTables(input: { branchId: number; zone: string; seats: number; count: number; name?: string }) {
  return apiAction<Message>("POST", "/tables", input);
}

export async function updateTable(
  id: number,
  input: { name?: string; seats?: number; zone?: string; posX?: number; posY?: number }
) {
  return apiAction<Message>("PATCH", `/tables/${Number(id)}`, input);
}

export async function deleteTable(id: number) {
  return apiAction<Message>("DELETE", `/tables/${Number(id)}`);
}

export async function createTableOrder(
  id: number,
  input: { items: OrderLine[]; notes?: string; guests?: number; customerName?: string; requestKey: string; pushEndpoint?: string }
) {
  return apiAction<Order>("POST", `/tables/${Number(id)}/orders`, input);
}

export async function closeTable(id: number, paymentMethodId: number) {
  return apiAction<Message & { total: number }>("POST", `/tables/${Number(id)}/close`, { paymentMethodId });
}

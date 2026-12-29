import type { Order } from "@/src/schemas";

export type TableOrder = {
  id: number;
  ticketNumber: number;
  status: Order["status"];
  total: number;
  guests: number | null;
  createdAt: string;
  items: { id: number; quantity: number; productName: string; variantName: string | null }[];
};

export type DiningTable = {
  id: number;
  name: string;
  seats: number;
  zone: string;
  posX: number;
  posY: number;
  branchId: number;
  /** Pedidos de la cuenta abierta; vacío = mesa libre. */
  orders: TableOrder[];
};

export type OrderLine = {
  productId: number;
  variantId: number | null;
  modifiers: number[];
  quantity: number;
  notes: string | null;
};

export const tableTotal = (t: DiningTable) => t.orders.reduce((sum, o) => sum + o.total, 0);
export const tableGuests = (t: DiningTable) => t.orders.reduce((sum, o) => sum + (o.guests ?? 0), 0);
export const money = (value: number) => `$${Math.round(value).toLocaleString("es-CO")}`;

import type { BadgeTone } from "@/components/ui/fluvi";
import type { Order } from "@/src/schemas";

/** Etiqueta y tono de cada estado: Pedido nuevo → Pedido tomado → En cocina → Entregado. */
export const ORDER_STATUS_META: Record<Order["status"], { label: string; tone: BadgeTone }> = {
  PENDING: { label: "Pedido nuevo", tone: "warning" },
  CONFIRMED: { label: "Pedido tomado", tone: "info" },
  PREPARING: { label: "En cocina", tone: "brand" },
  DELIVERED: { label: "Entregado", tone: "success" },
  CANCELLED: { label: "Cancelado", tone: "danger" },
};

export const isActiveStatus = (status: Order["status"]) =>
  status === "PENDING" || status === "CONFIRMED" || status === "PREPARING";

/** Mismas reglas que fluvi_backend/src/utils/orderAlerts.ts (el backend manda el push). */
const ALERT_MS = 15 * 60_000;
const MAX_MS = 12 * 60 * 60_000;

type AlertOrder = Pick<Order, "status" | "createdAt" | "alertSnoozedUntil">;

/** Momento en que toca avisar que el pedido sigue esperando; null si ya no aplica. */
export function alertDueAt(o: AlertOrder, now: number): number | null {
  const created = new Date(o.createdAt).getTime();
  if (!isActiveStatus(o.status) || !Number.isFinite(created) || now - created > MAX_MS) return null;
  return o.alertSnoozedUntil ? new Date(o.alertSnoozedUntil).getTime() : created + ALERT_MS;
}

export const isLate = (o: AlertOrder, now: number) => {
  const due = alertDueAt(o, now);
  return due !== null && now >= due;
};

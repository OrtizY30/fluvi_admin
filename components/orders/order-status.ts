import type { BadgeTone } from "@/components/ui/fluvi";
import type { Order } from "@/src/schemas";

/** Etiqueta y tono de cada estado de pedido (guía de marca). */
export const ORDER_STATUS_META: Record<Order["status"], { label: string; tone: BadgeTone }> = {
  PENDING: { label: "Pendiente", tone: "warning" },
  CONFIRMED: { label: "Confirmado", tone: "success" },
  DELIVERED: { label: "Entregado", tone: "info" },
  CANCELLED: { label: "Cancelado", tone: "danger" },
};

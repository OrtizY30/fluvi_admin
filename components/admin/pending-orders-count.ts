/**
 * Puente entre SocketNotifier (dueño del estado de pedidos pendientes) y el sidebar.
 * Guarda el último valor para que los componentes que montan tarde lo lean de inmediato.
 */
let lastCount: number | null = null;

export const PENDING_ORDERS_EVENT = "pendingOrdersCount";

export function publishPendingOrdersCount(count: number) {
  if (count === lastCount) return;
  lastCount = count;
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(PENDING_ORDERS_EVENT, { detail: { count } }));
  }
}

export function getLastPendingOrdersCount(): number | null {
  return lastCount;
}

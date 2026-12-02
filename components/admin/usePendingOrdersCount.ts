"use client";

import { useEffect, useState } from "react";
import { getLastPendingOrdersCount, PENDING_ORDERS_EVENT } from "./pending-orders-count";

/**
 * Conteo de pedidos pendientes para el sidebar.
 * Lo publica SocketNotifier (sincronización inicial, `new_order` y cambios de estado).
 * Devuelve null mientras no hay dato, y el sidebar no muestra número.
 */
export function usePendingOrdersCount(): number | null {
  const [count, setCount] = useState<number | null>(() => getLastPendingOrdersCount());

  useEffect(() => {
    const handler = (event: Event) => {
      const value = (event as CustomEvent<{ count?: number }>).detail?.count;
      setCount(typeof value === "number" && value >= 0 ? value : null);
    };
    window.addEventListener(PENDING_ORDERS_EVENT, handler);
    // Por si el valor se publicó entre el render y la suscripción
    setCount(getLastPendingOrdersCount());
    return () => window.removeEventListener(PENDING_ORDERS_EVENT, handler);
  }, []);

  return count;
}

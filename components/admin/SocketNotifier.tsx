"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { io, Socket } from "socket.io-client";
import { toast } from "@/src/lib/toast";
import { Volume2, WifiOff } from "lucide-react";
import { getSocketToken } from "@/actions/auth/get-socket-token-action";
import {
  confirmOrder,
  getOrders,
  snoozeOrderAlert,
  updateOrderStatus,
} from "@/actions/orders/order-actions";
import { alertDueAt, isActiveStatus } from "@/components/orders/order-status";
import type { Order } from "@/src/schemas";
import { ownTableOrders } from "@/src/lib/table-orders";
import OrderAlertBar, { type OrderAlert } from "./OrderAlertBar";
import { useUserStore } from "@/store/useUserStore";
import { formatCurrency } from "@/src/utils";
import { publishPendingOrdersCount } from "./pending-orders-count";
import { SOCKET_URL } from "@/src/config/site";

let currentSocketConnected = false;

export function getSocketConnected(): boolean {
  return currentSocketConnected;
}

function emitSocketStatus(connected: boolean) {
  currentSocketConnected = connected;
  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent("socketStatus", { detail: { connected } })
    );
  }
}

export default function SocketNotifier({ businessId }: { businessId: number }) {
  const [isDisconnected, setIsDisconnected] = useState(false);
  const [audioBlocked, setAudioBlocked] = useState(false);

  const socketRef = useRef<Socket | null>(null);
  const hasConnectedOnceRef = useRef(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Avisos sin atender: mientras haya alguno, suena.
  const [alerts, setAlerts] = useState<OrderAlert[]>([]);
  const alertsRef = useRef<OrderAlert[]>([]);
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  // Pedidos activos conocidos; null hasta la primera sincronización.
  const ordersRef = useRef<Map<number, Order> | null>(null);
  // Vencimiento ya avisado por pedido (al posponer cambia y vuelve a avisar).
  const notifiedDueRef = useRef<Map<number, number>>(new Map());

  const alarmIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const titleIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const originalTitle = useRef<string>("");

  const playNotificationSound = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = 0;
    const playPromise = audio.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          setAudioBlocked(false);
        })
        .catch((err: unknown) => {
          if (err instanceof DOMException && err.name === "AbortError") {
            return;
          }
          setAudioBlocked(true);
        });
    }
  }, []);

  const stopAlarm = useCallback(() => {
    if (alarmIntervalRef.current) {
      clearInterval(alarmIntervalRef.current);
      alarmIntervalRef.current = null;
    }
    if (titleIntervalRef.current) {
      clearInterval(titleIntervalRef.current);
      titleIntervalRef.current = null;
    }
    if (originalTitle.current) {
      document.title = originalTitle.current;
    }
  }, []);

  const startAlarm = useCallback(() => {
    // Reproducir primer chime de inmediato
    playNotificationSound();

    // Loop continuo cada 3.5 segundos para la alarma sonora
    if (!alarmIntervalRef.current) {
      alarmIntervalRef.current = setInterval(() => {
        playNotificationSound();
      }, 3500);
    }

    // Destello visual en el título de la pestaña
    if (!titleIntervalRef.current) {
      let isFlashing = false;
      titleIntervalRef.current = setInterval(() => {
        if (alertsRef.current.length > 0) {
          const count = alertsRef.current.length;
          document.title = isFlashing
            ? `(${count}) Pedidos por atender`
            : originalTitle.current;
          isFlashing = !isFlashing;
        } else {
          stopAlarm();
        }
      }, 1000);
    }
  }, [playNotificationSound, stopAlarm]);

  const updateAlerts = useCallback(
    (next: OrderAlert[]) => {
      alertsRef.current = next;
      setAlerts(next);
      if (next.length === 0) stopAlarm();
    },
    [stopAlarm]
  );

  const publishCount = useCallback(() => {
    const orders = [...(ordersRef.current?.values() ?? [])];
    publishPendingOrdersCount(orders.filter((o) => o.status === "PENDING").length);
  }, []);

  const raise = useCallback(
    (kind: OrderAlert["kind"], orders: Order[]) => {
      if (orders.length === 0) return;
      const ids = new Set(orders.map((o) => o.id));
      updateAlerts([
        ...alertsRef.current.filter((a) => !ids.has(a.order.id)),
        ...orders.map((order) => ({ kind, order })),
      ]);
      startAlarm();
    },
    [startAlarm, updateAlerts]
  );

  const silenceOrder = useCallback(
    (orderId: number) => {
      if (alertsRef.current.some((a) => a.order.id === orderId)) {
        updateAlerts(alertsRef.current.filter((a) => a.order.id !== orderId));
      }
    },
    [updateAlerts]
  );

  /** Cambio de un pedido (propio o de otro dispositivo): actualiza la espera y calla su aviso. */
  const applyUpdate = useCallback(
    (detail: Partial<Order> & { id: number }) => {
      const current = ordersRef.current?.get(detail.id);
      if (current && ordersRef.current) {
        const next = { ...current, ...detail };
        if (isActiveStatus(next.status)) ordersRef.current.set(next.id, next);
        else ordersRef.current.delete(next.id);
        publishCount();
        if (next.status !== current.status || next.alertSnoozedUntil !== current.alertSnoozedUntil) {
          silenceOrder(detail.id);
        }
      }
    },
    [publishCount, silenceOrder]
  );

  const checkLateOrders = useCallback(() => {
    const now = Date.now();
    const late = [...(ordersRef.current?.values() ?? [])]
      .filter((order) => {
        const due = alertDueAt(order, now);
        if (due === null || now < due || notifiedDueRef.current.get(order.id) === due) return false;
        notifiedDueRef.current.set(order.id, due);
        return true;
      })
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
    raise("late", late);
  }, [raise]);

  const syncOrders = useCallback(async () => {
    try {
      const res = await getOrders({ view: "active" });
      if (!("orders" in res)) return;
      const known = ordersRef.current;
      ordersRef.current = new Map(res.orders.map((o) => [o.id, o]));
      publishCount();
      const live = alertsRef.current.filter((a) => ordersRef.current?.has(a.order.id));
      if (live.length !== alertsRef.current.length) updateAlerts(live);
      // Entraron mientras el teléfono estaba bloqueado o sin conexión.
      if (known) raise("new", res.orders.filter((o) => o.status === "PENDING" && !known.has(o.id)));
      checkLateOrders();
    } catch {
      // Sin conexión: se reintenta al reconectar o al volver a la app.
    }
  }, [checkLateOrders, publishCount, raise, updateAlerts]);

  // Audio, título original, primera sincronización y revisión de pedidos en espera
  useEffect(() => {
    originalTitle.current = document.title;
    // Safari no reproduce ogg en todas las versiones de iOS
    const canOgg = document.createElement("audio").canPlayType('audio/ogg; codecs="vorbis"');
    const audio = new Audio(canOgg ? "/notification.ogg" : "/notification.mp3");
    audio.preload = "auto";
    audioRef.current = audio;

    if (businessId) void syncOrders();
    const lateInterval = setInterval(checkLateOrders, 15_000);
    const onVisible = () => {
      if (document.visibilityState === "visible") void syncOrders();
    };
    document.addEventListener("visibilitychange", onVisible);

    return () => {
      clearInterval(lateInterval);
      document.removeEventListener("visibilitychange", onVisible);
      stopAlarm();
      audio.pause();
      audioRef.current = null;
    };
  }, [businessId, checkLateOrders, stopAlarm, syncOrders]);

  // Tocar una notificación push con la app ya abierta (ver public/sw.js)
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    const onMessage = (e: MessageEvent) => {
      const { type, url } = (e.data ?? {}) as { type?: string; url?: string };
      if (type === "open-url" && typeof url === "string" && url.startsWith("/admin")) router.push(url);
    };
    navigator.serviceWorker.addEventListener("message", onMessage);
    return () => navigator.serviceWorker.removeEventListener("message", onMessage);
  }, [router]);

  // Silenciar alarma SOLO mediante evento explícito orderSilenced (al confirmar/rechazar/abrir)
  useEffect(() => {
    const handleSilenceOrder = (e: Event) => {
      const detail = (e as CustomEvent<{ id?: number; status?: string }>)
        .detail;
      const orderId = detail?.id;
      if (typeof orderId === "number") {
        silenceOrder(orderId);
        if (detail?.status) applyUpdate({ id: orderId, status: detail.status as Order["status"] });
      }
    };

    window.addEventListener("orderSilenced", handleSilenceOrder);
    return () => {
      window.removeEventListener("orderSilenced", handleSilenceOrder);
    };
  }, [applyUpdate, silenceOrder]);

  useEffect(() => {
    if (!businessId) return;

    hasConnectedOnceRef.current = false;

    const backendUrl =
      SOCKET_URL;

    const socket = io(backendUrl, {
      auth: async (cb) => {
        try {
          const token = await getSocketToken();
          cb({ token });
        } catch {
          cb({ token: null });
        }
      },
    });
    socketRef.current = socket;

    socket.on("connect", () => {
      socket.emit("join_business", businessId);
      setIsDisconnected(false);
      emitSocketStatus(true);

      if (hasConnectedOnceRef.current) {
        window.dispatchEvent(new CustomEvent("socketReconnected"));
        void syncOrders();
      } else {
        hasConnectedOnceRef.current = true;
      }
    });

    socket.on("disconnect", () => {
      setIsDisconnected(true);
      emitSocketStatus(false);
    });

    socket.on("connect_error", (err: Error) => {
      console.warn("Error de conexión al socket:", err.message);
      setIsDisconnected(true);
      emitSocketStatus(false);
    });

    socket.on("join_error", (message: string) => {
      console.warn("Error al unirse a la sala del negocio:", message);
    });

    socket.on("new_order", (order: Order) => {
      if (typeof order?.id !== "number") return;
      ordersRef.current ??= new Map();
      ordersRef.current.set(order.id, order);
      publishCount();
      // Quien tomó el pedido en la mesa ya lo sabe: solo suena en los demás dispositivos
      setTimeout(() => {
        if (!ownTableOrders.has(order.id)) raise("new", [order]);
      }, order.tableName ? 1500 : 0);
      window.dispatchEvent(new CustomEvent("newOrderReceived", { detail: order }));
    });

    // Contrato C3: actualización de pedido en tiempo real (estado, pago o alerta pospuesta)
    socket.on("order_updated", (detail: Partial<Order> & { id: number }) => {
      window.dispatchEvent(new CustomEvent("orderUpdated", { detail }));
      if (typeof detail?.id === "number") applyUpdate(detail);
    });

    // Pedidos de prueba borrados aquí, en otro dispositivo o desde Central
    socket.on("orders_deleted", ({ ids }: { ids: number[] }) => {
      if (!Array.isArray(ids)) return;
      ids.forEach((id) => {
        silenceOrder(id);
        ordersRef.current?.delete(id);
      });
      publishCount();
      window.dispatchEvent(new CustomEvent("ordersDeleted", { detail: { ids } }));
    });

    // Mesas creadas, ocupadas o cerradas en otro dispositivo
    socket.on("tables_updated", () => window.dispatchEvent(new CustomEvent("tablesUpdated")));

    // Contrato C6: cambio de estado abierto/cerrado del negocio
    socket.on("business_status", (detail: { isOpen: boolean }) => {
      window.dispatchEvent(
        new CustomEvent("businessStatusChanged", { detail })
      );
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
      hasConnectedOnceRef.current = false;
      emitSocketStatus(false);
    };
  }, [applyUpdate, businessId, publishCount, raise, silenceOrder, syncOrders]);

  const handleUnlockAudio = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    try {
      const hasActiveAlarms = alertsRef.current.length > 0;
      audio.muted = !hasActiveAlarms;
      audio.currentTime = 0;
      await audio.play();
      if (!hasActiveAlarms) {
        audio.pause();
        audio.currentTime = 0;
        audio.muted = false;
      }
      setAudioBlocked(false);
    } catch {
      audio.muted = false;
      setAudioBlocked(true);
    }
  };

  const money = (value: number) => {
    const country = (useUserStore.getState().user?.country || "colombia")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();
    return formatCurrency(value, country);
  };

  const viewOrder = (order: Order | null) => {
    updateAlerts(order ? alertsRef.current.filter((a) => a.order.id !== order.id) : []);
    router.push(order ? `/admin/lista-pedidos?pedido=${order.id}` : "/admin/lista-pedidos");
  };

  const notifyUpdate = (detail: Partial<Order> & { id: number }) => {
    applyUpdate(detail);
    window.dispatchEvent(new CustomEvent("orderUpdated", { detail }));
  };

  const markPreparing = async (order: Order) => {
    setBusy(true);
    try {
      if (order.status === "PENDING") {
        const taken = await confirmOrder(order.id);
        if (taken.error) {
          toast.error(taken.error);
          viewOrder(order);
          return;
        }
        notifyUpdate({ id: order.id, status: "CONFIRMED" });
      }
      const res = await updateOrderStatus(order.id, "PREPARING");
      if (res.error) {
        toast.error(res.error);
        return;
      }
      notifyUpdate({
        id: order.id,
        status: "PREPARING",
        preparingAt: res.preparingAt,
        alertSnoozedUntil: res.alertSnoozedUntil,
      });
      toast.success("Pedido en cocina");
    } finally {
      setBusy(false);
    }
  };

  const snooze = async (order: Order) => {
    setBusy(true);
    try {
      const res = await snoozeOrderAlert(order.id);
      if ("error" in res) toast.error(res.error);
      else {
        notifyUpdate(res.patch);
        toast.success("Te avisamos en 5 min");
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <OrderAlertBar
        alerts={alerts}
        money={money}
        busy={busy}
        onView={viewOrder}
        onSilence={() => updateAlerts([])}
        onPreparing={(order) => void markPreparing(order)}
        onSnooze={(order) => void snooze(order)}
      />

      {(audioBlocked || isDisconnected) && (
        <div className="pointer-events-none fixed inset-x-0 bottom-[max(12px,env(safe-area-inset-bottom))] z-50 flex flex-wrap justify-center gap-2 px-3">
          {audioBlocked && (
            <button
              type="button"
              onClick={() => void handleUnlockAudio()}
              className="pointer-events-auto flex h-10 cursor-pointer items-center gap-2 rounded-full bg-warning px-4 text-xs font-bold text-white shadow-overlay focus-visible:shadow-focus focus-visible:outline-none"
            >
              <Volume2 size={15} aria-hidden="true" />
              Activar sonido de pedidos
            </button>
          )}
          {isDisconnected && (
            <div
              role="status"
              className="flex h-10 items-center gap-2 rounded-full bg-ink/90 px-3 text-xs font-semibold text-white shadow-overlay"
            >
              <WifiOff size={13} className="text-brand-soft" aria-hidden="true" />
              Sin conexión en tiempo real
            </div>
          )}
        </div>
      )}
    </>
  );
}

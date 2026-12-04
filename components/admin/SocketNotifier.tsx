"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { io, Socket } from "socket.io-client";
import { toast } from "react-toastify";
import { ORDERS_TOAST_CONTAINER } from "@/src/lib/toast";
import { Volume2, WifiOff } from "lucide-react";
import { getSocketToken } from "@/actions/auth/get-socket-token-action";
import { getOrders } from "@/actions/orders/order-actions";
import { useUserStore } from "@/store/useUserStore";
import { formatCurrency } from "@/src/utils";
import { publishPendingOrdersCount } from "./pending-orders-count";
import { SOCKET_URL } from "@/src/config/site";

const TEN_MINUTES_MS = 10 * 60 * 1000;
const OVERDUE_REPEAT_MS = 2 * 60 * 1000;

/** Campos del evento `new_order` que usa este componente. */
type NewOrderPayload = {
  id?: number;
  createdAt?: string;
  customerName?: string | null;
  total?: number | string;
  ticketNumber?: number | string | null;
};

let currentSocketConnected = false;
let initialPendingSyncBusinessId: number | null = null;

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

  const activeAlarmOrderIds = useRef<Set<number>>(new Set());
  const pendingOrdersRef = useRef<Map<number, number>>(new Map());
  const lastOverdueTriggerRef = useRef<Map<number, number>>(new Map());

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
        if (activeAlarmOrderIds.current.size > 0) {
          const count = activeAlarmOrderIds.current.size;
          document.title = isFlashing
            ? `(${count}) 🛒 ¡Nuevo Pedido!`
            : originalTitle.current;
          isFlashing = !isFlashing;
        } else {
          stopAlarm();
        }
      }, 1000);
    }
  }, [playNotificationSound, stopAlarm]);

  const silenceOrder = useCallback(
    (orderId: number, status?: string) => {
      if (activeAlarmOrderIds.current.has(orderId)) {
        activeAlarmOrderIds.current.delete(orderId);
        if (activeAlarmOrderIds.current.size === 0) {
          stopAlarm();
        }
      }
      if (status && status !== "PENDING") {
        pendingOrdersRef.current.delete(orderId);
        lastOverdueTriggerRef.current.delete(orderId);
        publishPendingOrdersCount(pendingOrdersRef.current.size);
      }
    },
    [stopAlarm]
  );

  const checkOverduePendingOrders = useCallback(() => {
    const now = Date.now();
    let shouldTrigger = false;

    pendingOrdersRef.current.forEach((createdAtMs, orderId) => {
      if (now - createdAtMs >= TEN_MINUTES_MS) {
        if (!activeAlarmOrderIds.current.has(orderId)) {
          const lastTriggered = lastOverdueTriggerRef.current.get(orderId) ?? 0;
          if (now - lastTriggered >= OVERDUE_REPEAT_MS) {
            lastOverdueTriggerRef.current.set(orderId, now);
            activeAlarmOrderIds.current.add(orderId);
            shouldTrigger = true;
          }
        }
      }
    });

    if (shouldTrigger) {
      startAlarm();
    }
  }, [startAlarm]);

  const syncPendingOrders = useCallback(async () => {
    try {
      const res = await getOrders();
      if ("orders" in res) {
        const nextPending = new Map<number, number>();
        for (const order of res.orders) {
          if (order.status === "PENDING") {
            nextPending.set(order.id, new Date(order.createdAt).getTime());
          } else {
            silenceOrder(order.id, order.status);
          }
        }
        pendingOrdersRef.current = nextPending;
        publishPendingOrdersCount(nextPending.size);
        checkOverduePendingOrders();
      }
    } catch {
      // Fallo silencioso al sincronizar pendientes para alarma
    }
  }, [checkOverduePendingOrders, silenceOrder]);

  // Inicializar audio, título original y temporizador de pedidos PENDING > 10 min
  useEffect(() => {
    originalTitle.current = document.title;
    const audio = new Audio("/notification.ogg");
    audio.preload = "auto";
    audioRef.current = audio;

    if (businessId && initialPendingSyncBusinessId !== businessId) {
      initialPendingSyncBusinessId = businessId;
      void syncPendingOrders();
    }
    const overdueInterval = setInterval(checkOverduePendingOrders, 30_000);

    return () => {
      clearInterval(overdueInterval);
      stopAlarm();
      audio.pause();
      audioRef.current = null;
    };
  }, [businessId, checkOverduePendingOrders, stopAlarm, syncPendingOrders]);

  // Silenciar alarma SOLO mediante evento explícito orderSilenced (al confirmar/rechazar/abrir)
  useEffect(() => {
    const handleSilenceOrder = (e: Event) => {
      const detail = (e as CustomEvent<{ id?: number; status?: string }>)
        .detail;
      const orderId = detail?.id;
      if (typeof orderId === "number") {
        silenceOrder(orderId, detail?.status);
      }
    };

    window.addEventListener("orderSilenced", handleSilenceOrder);
    return () => {
      window.removeEventListener("orderSilenced", handleSilenceOrder);
    };
  }, [silenceOrder]);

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
        void syncPendingOrders();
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

    socket.on("new_order", (order: NewOrderPayload) => {
      // Registrar pedido pendiente y activar alarma
      const createdAtMs = order?.createdAt
        ? new Date(order.createdAt).getTime()
        : Date.now();
      if (typeof order?.id === "number") {
        pendingOrdersRef.current.set(order.id, createdAtMs);
        publishPendingOrdersCount(pendingOrdersRef.current.size);
        activeAlarmOrderIds.current.add(order.id);
        startAlarm();
      }

      const customer = order.customerName || "Cliente";
      const rawCountry = useUserStore.getState().user?.country || "";
      const normalizedCountry = rawCountry
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim();
      const total = formatCurrency(
        Number(order.total) || 0,
        normalizedCountry || "colombia"
      );

      // Mostrar número de ticket si viene en la respuesta, si no usar ID
      const identifier = order.ticketNumber
        ? `Ticket #${String(order.ticketNumber).padStart(2, "0")}`
        : `Pedido #${order.id}`;
      const msg = `🛒 ¡Nuevo ${identifier}! ${customer} por ${total}`;

      toast.success(msg, {
        // Contenedor propio: no lo reemplazan ni lo apilan los avisos de confirmación.
        containerId: ORDERS_TOAST_CONTAINER,
        toastId: `order-${order.id ?? identifier}`,
        position: "top-right",
        autoClose: false,
        closeOnClick: true,
        theme: "colored",
        onClick: () => {
          window.dispatchEvent(
            new CustomEvent("orderSilenced", { detail: { id: order.id } })
          );
        },
      });

      // Notificar al listado de pedidos
      window.dispatchEvent(
        new CustomEvent("newOrderReceived", { detail: order })
      );
    });

    // Contrato C3: actualización de estado de pedido en tiempo real
    socket.on("order_updated", (detail: { id: number; status: string }) => {
      window.dispatchEvent(new CustomEvent("orderUpdated", { detail }));
      if (detail && typeof detail.id === "number" && detail.status !== "PENDING") {
        silenceOrder(detail.id, detail.status);
      }
    });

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
  }, [businessId, silenceOrder, startAlarm, syncPendingOrders]);

  const handleUnlockAudio = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    try {
      const hasActiveAlarms = activeAlarmOrderIds.current.size > 0;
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

  if (!audioBlocked && !isDisconnected) return null;

  return (
    <>
      {audioBlocked && (
        <div className="fixed top-3 left-1/2 -translate-x-1/2 z-50">
          <button
            type="button"
            onClick={() => void handleUnlockAudio()}
            className="flex cursor-pointer items-center gap-2 rounded-full bg-warning px-4 py-2 text-xs font-bold text-white shadow-overlay transition-opacity hover:opacity-90 focus-visible:shadow-focus focus-visible:outline-none"
          >
            <Volume2 size={15} />
            <span>Activar sonido de pedidos</span>
          </button>
        </div>
      )}

      {isDisconnected && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 right-4 z-50 flex items-center gap-2 rounded-full bg-ink/90 px-3 py-1.5 text-xs font-semibold text-white shadow-overlay md:bottom-4"
        >
          <span className="size-2 animate-pulse rounded-full bg-brand-primary" />
          <WifiOff size={13} className="text-brand-soft" />
          <span>Sin conexión en tiempo real</span>
        </div>
      )}
    </>
  );
}

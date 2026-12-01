"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { Order } from "@/src/schemas";
import {
  Paper,
  Button,
  Chip,
  Typography,
  Box,
  Divider,
  IconButton,
} from "@mui/material";
import {
  CheckCircle,
  Clock,
  User,
  Eye,
  AlertTriangle,
  CheckSquare,
  XCircle,
  RefreshCw,
  StickyNote,
  X,
  Store,
  History,
  Loader2,
} from "lucide-react";
import {
  confirmOrder,
  updateOrderStatus,
  cancelOrder,
  getOrders,
  MissingStockItem,
} from "@/actions/orders/order-actions";
import { useBusinessStore } from "@/store/useBusinessStore";
import { toast } from "react-toastify";
import { FluviToast } from "../ui/FluviToast";
import OrderDetailsDrawer from "./OrderDetailsDrawer";
import CancelOrderDialog from "./CancelOrderDialog";
import { getSocketConnected } from "../admin/SocketNotifier";
import {
  formatDateTimeInTimezone,
  getDateKeyInTimezone,
  getGroupDateLabel,
  getOrderItemModifiers,
  getOrderItemProductName,
  getOrderItemVariantName,
  getSafeTimezone,
} from "./order-utils";

type OrderTab =
  | "ACTIVE"
  | "PENDING"
  | "CONFIRMED"
  | "DELIVERED"
  | "CANCELLED"
  | "HISTORY";

type StockErrorInfo = {
  error: string;
  missing: MissingStockItem[];
};

type OrderListProps = {
  initialOrders: Order[];
  initialError?: string | null;
};

function formatElapsedText(diffMinutes: number): string {
  if (diffMinutes < 1) {
    return "Hace menos de un minuto";
  }
  if (diffMinutes < 60) {
    return `Hace ${diffMinutes} ${diffMinutes === 1 ? "minuto" : "minutos"}`;
  }
  const hours = Math.floor(diffMinutes / 60);
  const mins = diffMinutes % 60;
  return `Hace ${hours}h${mins > 0 ? ` ${mins}m` : ""}`;
}

// Tarjeta individual de Pedido alimentada por el reloj compartido de OrderList
function OrderCard({
  order,
  now,
  timezone,
  isLoading,
  stockError,
  onDismissStockError,
  handleConfirm,
  handleUpdateStatus,
  onRequestCancel,
  onSelect,
}: {
  order: Order;
  now: number | null;
  timezone: string;
  isLoading: boolean;
  stockError?: StockErrorInfo | null;
  onDismissStockError: () => void;
  handleConfirm: (id: number) => void;
  handleUpdateStatus: (id: number, status: string) => void;
  onRequestCancel: () => void;
  onSelect: () => void;
}) {
  const isActiveStatus =
    order.status === "PENDING" || order.status === "CONFIRMED";

  // SLA de CONFIRMED medido desde confirmedAt (fallback createdAt)
  const slaReferenceDate =
    order.status === "CONFIRMED" && order.confirmedAt
      ? order.confirmedAt
      : order.createdAt;
  const slaReferenceMs = new Date(slaReferenceDate).getTime();
  const diffMinutes =
    now !== null && Number.isFinite(slaReferenceMs)
      ? Math.max(0, Math.floor((now - slaReferenceMs) / 60000))
      : 0;
  const elapsedText = now !== null ? formatElapsedText(diffMinutes) : "";

  let slaClass = "border border-gray-100";
  if (isActiveStatus) {
    if (now !== null && diffMinutes >= 15) {
      slaClass =
        "border-2 border-rose-500 shadow-lg shadow-rose-100/50 animate-[pulse_1.5s_infinite]";
    } else if (now !== null && diffMinutes >= 10) {
      slaClass =
        "border-2 border-amber-500 shadow-md shadow-amber-100/40 animate-[pulse_2.5s_infinite]";
    } else {
      slaClass = "border border-gray-200/80";
    }
  }

  return (
    <Paper
      elevation={0}
      className={`rounded-2xl overflow-hidden p-5 md:p-6 hover:shadow-lg transition-all bg-white ${slaClass}`}
    >
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="space-y-2 flex-1 min-w-0">
          <Box className="flex items-center flex-wrap gap-2">
            <Typography
              variant="h6"
              className="font-bold text-gray-800 flex items-baseline gap-2"
            >
              <span>
                {order.ticketNumber
                  ? `Ticket #${String(order.ticketNumber).padStart(2, "0")}`
                  : `Pedido #${order.id}`}
              </span>
              {order.ticketNumber && (
                <span className="text-xs font-semibold text-gray-400">
                  (Ref: #{order.id})
                </span>
              )}
            </Typography>
            <Chip
              label={
                order.status === "PENDING"
                  ? "Pendiente"
                  : order.status === "CONFIRMED"
                    ? "Confirmado"
                    : order.status === "DELIVERED"
                      ? "Entregado"
                      : "Cancelado"
              }
              color={
                order.status === "PENDING"
                  ? "warning"
                  : order.status === "CONFIRMED"
                    ? "success"
                    : order.status === "DELIVERED"
                      ? "info"
                      : "error"
              }
              size="small"
              variant="outlined"
              sx={{ fontWeight: "bold" }}
            />
            <span className="text-xs text-gray-500 bg-gray-100 px-2.5 py-1 rounded-lg font-bold">
              {order.items.length}{" "}
              {order.items.length === 1 ? "Producto" : "Productos"}
            </span>
            {order.branch?.name && (
              <span className="inline-flex items-center gap-1 text-xs text-slate-700 bg-slate-100 border border-slate-200 px-2.5 py-1 rounded-lg font-semibold">
                <Store size={12} className="text-slate-500 shrink-0" />
                {order.branch.name}
              </span>
            )}
          </Box>

          <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500">
            <span className="flex items-center gap-1">
              <User size={14} className="text-gray-400" />{" "}
              {order.customerName || "Cliente"}
            </span>
            <span className="flex items-center gap-1">
              <Clock size={14} className="text-gray-400" />{" "}
              {formatDateTimeInTimezone(order.createdAt, timezone)}
            </span>
          </div>

          {/* SLA Indicadores de Retraso (aplica a PENDING y CONFIRMED) */}
          {isActiveStatus && now !== null && (
            <div className="flex items-center gap-1.5 text-xs font-bold mt-1">
              {diffMinutes < 10 ? (
                <span className="text-emerald-600 flex items-center gap-1 bg-emerald-50 px-2 py-0.5 rounded-md">
                  <Clock size={12} />{" "}
                  {order.status === "PENDING"
                    ? `Recibido recientemente (${elapsedText})`
                    : `En preparación (${elapsedText})`}
                </span>
              ) : diffMinutes < 15 ? (
                <span className="text-amber-600 flex items-center gap-1 bg-amber-50 px-2 py-0.5 rounded-md animate-pulse">
                  <AlertTriangle size={12} />{" "}
                  {order.status === "PENDING"
                    ? `Demorado: Sin confirmar (${elapsedText})`
                    : `Demorado: En cocina (${elapsedText})`}
                </span>
              ) : (
                <span className="text-rose-600 flex items-center gap-1 bg-rose-50 px-2 py-0.5 rounded-md animate-pulse">
                  <AlertTriangle size={12} className="text-rose-600" />{" "}
                  {order.status === "PENDING"
                    ? `¡Crítico: Espera excedida! (${elapsedText})`
                    : `¡Crítico: Tiempo en cocina excedido! (${elapsedText})`}
                </span>
              )}
            </div>
          )}
        </div>

        <div className="flex flex-row md:flex-col items-center md:items-end justify-between w-full md:w-auto gap-2 shrink-0">
          <Typography variant="h5" className="font-black text-brand-primary">
            ${order.total.toLocaleString()}
          </Typography>
          <Button
            variant="text"
            size="small"
            startIcon={<Eye size={16} />}
            onClick={onSelect}
            sx={{ fontWeight: "bold", textTransform: "none" }}
          >
            Ver detalle
          </Button>
        </div>
      </div>

      {/* Ítems del pedido visibles directamente en la tarjeta para cocina */}
      {order.items.length > 0 && (
        <div className="mt-4 bg-slate-50/80 border border-slate-100 rounded-xl p-3.5 space-y-2">
          <ul className="space-y-2">
            {order.items.map((item, idx) => {
              const productName = getOrderItemProductName(item);
              const variantName = getOrderItemVariantName(item);
              const modifiers = getOrderItemModifiers(item);

              return (
                <li
                  key={item.id ?? `${item.productId ?? "deleted"}-${idx}`}
                  className="text-sm text-gray-800 flex items-start gap-2"
                >
                  <span className="font-black text-brand-primary bg-brand-primary/10 px-1.5 py-0.5 rounded text-xs shrink-0 mt-0.5">
                    {item.quantity}×
                  </span>
                  <div className="min-w-0">
                    <span className="font-semibold">{productName}</span>
                    {variantName && (
                      <span className="text-gray-500 font-medium">
                        {" "}
                        · {variantName}
                      </span>
                    )}
                    {modifiers.length > 0 && (
                      <p className="text-xs text-gray-500 mt-0.5">
                        {modifiers.map((mod) => `+ ${mod.name}`).join("  ")}
                      </p>
                    )}
                    {item.notes && (
                      <p className="mt-1 inline-block text-xs font-semibold text-amber-900 bg-amber-100/90 border border-amber-200 px-2 py-0.5 rounded-md">
                        Nota: {item.notes}
                      </p>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {/* Notas del pedido visibles directamente en la tarjeta */}
      {order.notes && (
        <div className="mt-3 bg-amber-50 border border-amber-200 rounded-xl px-3.5 py-2.5 flex items-start gap-2 text-xs text-amber-900">
          <StickyNote size={14} className="text-amber-700 shrink-0 mt-0.5" />
          <div className="min-w-0">
            <span className="font-bold uppercase tracking-wide text-amber-800 mr-1.5">
              Notas:
            </span>
            <span className="whitespace-pre-line">{order.notes}</span>
          </div>
        </div>
      )}

      {/* Motivo de cancelación (R5) */}
      {order.cancelReason && (
        <div className="mt-3 bg-rose-50 border border-rose-200 rounded-xl px-3.5 py-2.5 flex items-start gap-2 text-xs text-rose-900">
          <XCircle size={14} className="text-rose-600 shrink-0 mt-0.5" />
          <div className="min-w-0">
            <span className="font-bold uppercase tracking-wide text-rose-800 mr-1.5">
              Motivo de cancelación:
            </span>
            <span className="whitespace-pre-line">{order.cancelReason}</span>
          </div>
        </div>
      )}

      {/* Error de stock insuficiente C4 listando insumos faltantes */}
      {stockError && stockError.missing.length > 0 && (
        <div className="mt-3 bg-rose-50 border border-rose-200 rounded-xl p-3.5 space-y-1.5">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-1.5 text-rose-700 font-bold text-xs">
              <AlertTriangle size={14} className="shrink-0" />
              <span>{stockError.error}</span>
            </div>
            <IconButton
              size="small"
              onClick={onDismissStockError}
              aria-label="Cerrar aviso de stock"
              sx={{ p: 0.25 }}
            >
              <X size={14} className="text-rose-500" />
            </IconButton>
          </div>
          <ul className="text-xs text-rose-800 space-y-0.5 pl-5 list-disc">
            {stockError.missing.map((m, idx) => (
              <li key={`${m.ingredient}-${idx}`}>
                <span className="font-semibold">{m.ingredient}:</span> requiere{" "}
                {m.required}, disponible {m.available}
              </li>
            ))}
          </ul>
        </div>
      )}

      {isActiveStatus && (
        <>
          <Divider className="my-4" />
          <div className="flex flex-wrap justify-end gap-2.5 w-full mt-3">
            {order.status === "PENDING" && (
              <>
                <Button
                  variant="outlined"
                  color="error"
                  startIcon={<XCircle size={18} />}
                  onClick={onRequestCancel}
                  disabled={isLoading}
                  sx={{
                    borderRadius: 3,
                    px: 2.5,
                    textTransform: "none",
                    fontWeight: "bold",
                  }}
                >
                  Rechazar
                </Button>
                <Button
                  variant="contained"
                  startIcon={<CheckCircle size={18} />}
                  onClick={() => handleConfirm(order.id)}
                  disabled={isLoading}
                  sx={{
                    bgcolor: "brand.primary",
                    borderRadius: 3,
                    px: 3,
                    textTransform: "none",
                    fontWeight: "bold",
                    "&:hover": { bgcolor: "brand.hover" },
                  }}
                >
                  {isLoading ? "Confirmando..." : "Confirmar"}
                </Button>
              </>
            )}

            {order.status === "CONFIRMED" && (
              <>
                <Button
                  variant="outlined"
                  color="error"
                  startIcon={<XCircle size={18} />}
                  onClick={onRequestCancel}
                  disabled={isLoading}
                  sx={{
                    borderRadius: 3,
                    px: 2.5,
                    textTransform: "none",
                    fontWeight: "bold",
                  }}
                >
                  Cancelar
                </Button>
                <Button
                  variant="outlined"
                  color="success"
                  startIcon={<CheckSquare size={18} />}
                  onClick={() => handleUpdateStatus(order.id, "DELIVERED")}
                  disabled={isLoading}
                  sx={{
                    borderRadius: 3,
                    px: 3,
                    textTransform: "none",
                    fontWeight: "bold",
                  }}
                >
                  {isLoading ? "Actualizando..." : "Entregar"}
                </Button>
              </>
            )}
          </div>
        </>
      )}
    </Paper>
  );
}

export default function OrderList({
  initialOrders,
  initialError = null,
}: OrderListProps) {
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [loadError, setLoadError] = useState<string | null>(initialError);
  const [isRetrying, setIsRetrying] = useState(false);
  const [loadingIds, setLoadingIds] = useState<Set<number>>(() => new Set());
  const [stockErrors, setStockErrors] = useState<
    Record<number, StockErrorInfo>
  >({});
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedOrderId, setSelectedOrderId] = useState<number | null>(null);
  const [cancelTargetOrderId, setCancelTargetOrderId] = useState<number | null>(
    null
  );
  const [activeTab, setActiveTab] = useState<OrderTab>("ACTIVE");
  const [now, setNow] = useState<number | null>(null);

  // Estado de paginación para la pestaña Historial (R4: view=history)
  const [hasLoadedHistory, setHasLoadedHistory] = useState(false);
  const [historyPage, setHistoryPage] = useState(0);
  const [historyHasMore, setHistoryHasMore] = useState(false);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [historyError, setHistoryError] = useState<string | null>(null);

  const isFetchingRef = useRef(false);
  const isFetchingHistoryRef = useRef(false);

  const rawBusinessTimezone = useBusinessStore(
    (state) => state.business?.timezone
  );
  const businessTimezone = getSafeTimezone(rawBusinessTimezone);

  const selectedOrder =
    selectedOrderId !== null
      ? (orders.find((o) => o.id === selectedOrderId) ?? null)
      : null;

  const cancelTargetOrder =
    cancelTargetOrderId !== null
      ? (orders.find((o) => o.id === cancelTargetOrderId) ?? null)
      : null;

  const addLoadingId = useCallback((id: number) => {
    setLoadingIds((prev) => {
      const next = new Set(prev);
      next.add(id);
      return next;
    });
  }, []);

  const removeLoadingId = useCallback((id: number) => {
    setLoadingIds((prev) => {
      if (!prev.has(id)) return prev;
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  }, []);

  const mergeOrdersById = useCallback((freshOrders: Order[]) => {
    setOrders((prev) => {
      const byId = new Map<number, Order>();
      for (const order of prev) {
        byId.set(order.id, order);
      }
      for (const fresh of freshOrders) {
        byId.set(fresh.id, fresh);
      }
      return Array.from(byId.values());
    });
  }, []);

  // Sincronizar props iniciales usando actualización funcional
  useEffect(() => {
    setLoadError(initialError);
    if (!initialError) {
      setOrders((prev) => {
        if (prev.length === 0) return initialOrders;
        const byId = new Map<number, Order>();
        for (const o of initialOrders) {
          byId.set(o.id, o);
        }
        for (const o of prev) {
          if (!byId.has(o.id)) {
            byId.set(o.id, o);
          }
        }
        return Array.from(byId.values());
      });
    }
  }, [initialOrders, initialError]);

  // Único reloj compartido para todas las tarjetas (actualiza cada 30 s)
  useEffect(() => {
    setNow(Date.now());
    const interval = setInterval(() => {
      setNow(Date.now());
    }, 30_000);
    return () => clearInterval(interval);
  }, []);

  // Refetch de pedidos activos (R4: view=active) con fusión por id
  const refetchOrders = useCallback(
    async (isManualRetry = false) => {
      if (isFetchingRef.current) return;
      isFetchingRef.current = true;
      if (isManualRetry) setIsRetrying(true);

      try {
        const res = await getOrders({ view: "active" });
        if ("error" in res) {
          if (isManualRetry) {
            setLoadError(res.error);
            toast.error(<FluviToast type="error" msg={res.error} />);
          }
        } else {
          setLoadError(null);
          mergeOrdersById(res.orders);
        }
      } catch {
        if (isManualRetry) {
          const msg = "No se pudieron cargar los pedidos";
          setLoadError(msg);
          toast.error(<FluviToast type="error" msg={msg} />);
        }
      } finally {
        isFetchingRef.current = false;
        if (isManualRetry) setIsRetrying(false);
      }
    },
    [mergeOrdersById]
  );

  // Cargar página del historial (R4: view=history&page=N)
  const loadHistoryPage = useCallback(
    async (pageToLoad: number) => {
      if (isFetchingHistoryRef.current) return;
      isFetchingHistoryRef.current = true;
      setIsLoadingHistory(true);
      setHistoryError(null);

      try {
        const res = await getOrders({ view: "history", page: pageToLoad });
        if ("error" in res) {
          setHistoryError(res.error);
          toast.error(<FluviToast type="error" msg={res.error} />);
        } else {
          mergeOrdersById(res.orders);
          setHistoryPage(res.page);
          setHistoryHasMore(res.hasMore);
          setHasLoadedHistory(true);
        }
      } catch {
        const msg = "No se pudo cargar el historial de pedidos";
        setHistoryError(msg);
        toast.error(<FluviToast type="error" msg={msg} />);
      } finally {
        isFetchingHistoryRef.current = false;
        setIsLoadingHistory(false);
      }
    },
    [mergeOrdersById]
  );

  const handleSelectTab = (tab: OrderTab) => {
    setActiveTab(tab);
    if (tab === "HISTORY" && !hasLoadedHistory) {
      void loadHistoryPage(1);
    }
  };

  // Escuchar eventos en tiempo real: newOrderReceived, orderUpdated, socketReconnected, socketStatus
  // + visibilitychange + respaldo (60 s sin socket, 5 min con socket conectado)
  useEffect(() => {
    let socketConnected = getSocketConnected();
    let backupInterval: ReturnType<typeof setInterval> | null = null;

    const startBackupInterval = (connected: boolean) => {
      if (backupInterval) {
        clearInterval(backupInterval);
      }
      const intervalMs = connected ? 5 * 60_000 : 60_000;
      backupInterval = setInterval(() => {
        if (document.visibilityState === "visible") {
          void refetchOrders(false);
        }
      }, intervalMs);
    };

    const handleNewOrder = (e: Event) => {
      const newOrder = (e as CustomEvent<Order>).detail;
      if (!newOrder || typeof newOrder.id !== "number") return;
      setOrders((prev) => {
        if (prev.some((order) => order.id === newOrder.id)) return prev;
        return [newOrder, ...prev];
      });
    };

    const handleOrderUpdated = (e: Event) => {
      const detail = (
        e as CustomEvent<{
          id: number;
          status: Order["status"];
          cancelReason?: string | null;
          confirmedAt?: string | null;
          deliveredAt?: string | null;
          cancelledAt?: string | null;
        }>
      ).detail;
      if (!detail || typeof detail.id !== "number" || !detail.status) return;
      setOrders((prev) =>
        prev.map((o) => {
          if (o.id !== detail.id) return o;
          return {
            ...o,
            status: detail.status,
            cancelReason:
              detail.cancelReason !== undefined
                ? detail.cancelReason
                : o.cancelReason,
            confirmedAt:
              detail.confirmedAt !== undefined
                ? detail.confirmedAt
                : detail.status === "CONFIRMED" && !o.confirmedAt
                  ? new Date().toISOString()
                  : o.confirmedAt,
            deliveredAt:
              detail.deliveredAt !== undefined
                ? detail.deliveredAt
                : detail.status === "DELIVERED" && !o.deliveredAt
                  ? new Date().toISOString()
                  : o.deliveredAt,
            cancelledAt:
              detail.cancelledAt !== undefined
                ? detail.cancelledAt
                : detail.status === "CANCELLED" && !o.cancelledAt
                  ? new Date().toISOString()
                  : o.cancelledAt,
          };
        })
      );
      if (detail.status !== "PENDING") {
        setStockErrors((prev) => {
          if (!(detail.id in prev)) return prev;
          const next = { ...prev };
          delete next[detail.id];
          return next;
        });
      }
    };

    const handleSocketReconnected = () => {
      void refetchOrders(false);
      startBackupInterval(socketConnected);
    };

    const handleSocketStatus = (e: Event) => {
      const detail = (e as CustomEvent<{ connected?: boolean }>).detail;
      const nextConnected = Boolean(detail?.connected);
      if (nextConnected === socketConnected) return;
      socketConnected = nextConnected;
      startBackupInterval(socketConnected);
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        void refetchOrders(false);
        startBackupInterval(socketConnected);
      }
    };

    window.addEventListener("newOrderReceived", handleNewOrder);
    window.addEventListener("orderUpdated", handleOrderUpdated);
    window.addEventListener("socketReconnected", handleSocketReconnected);
    window.addEventListener("socketStatus", handleSocketStatus);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    startBackupInterval(socketConnected);

    return () => {
      window.removeEventListener("newOrderReceived", handleNewOrder);
      window.removeEventListener("orderUpdated", handleOrderUpdated);
      window.removeEventListener("socketReconnected", handleSocketReconnected);
      window.removeEventListener("socketStatus", handleSocketStatus);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      if (backupInterval) {
        clearInterval(backupInterval);
      }
    };
  }, [refetchOrders]);

  const handleConfirm = async (orderId: number): Promise<boolean> => {
    addLoadingId(orderId);
    setStockErrors((prev) => {
      if (!(orderId in prev)) return prev;
      const next = { ...prev };
      delete next[orderId];
      return next;
    });

    try {
      const res = await confirmOrder(orderId);
      if ("error" in res && res.error) {
        if (Array.isArray(res.missing) && res.missing.length > 0) {
          setStockErrors((prev) => ({
            ...prev,
            [orderId]: { error: res.error, missing: res.missing! },
          }));
          const missingSummary = res.missing
            .map(
              (m) =>
                `${m.ingredient} (req. ${m.required}, disp. ${m.available})`
            )
            .join(", ");
          toast.error(
            <FluviToast
              type="error"
              msg={`${res.error}: ${missingSummary}`}
            />
          );
        } else {
          toast.error(<FluviToast type="error" msg={res.error} />);
        }
        return false;
      }

      const confirmedAt =
        "confirmedAt" in res && typeof res.confirmedAt === "string"
          ? res.confirmedAt
          : new Date().toISOString();

      toast.success(
        <FluviToast
          type="success"
          msg="Pedido confirmado e inventario actualizado"
        />
      );
      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId
            ? { ...o, status: "CONFIRMED", confirmedAt }
            : o
        )
      );
      window.dispatchEvent(
        new CustomEvent("orderSilenced", {
          detail: { id: orderId, status: "CONFIRMED" },
        })
      );
      return true;
    } catch {
      toast.error(<FluviToast type="error" msg="Error al confirmar pedido" />);
      return false;
    } finally {
      removeLoadingId(orderId);
    }
  };

  const handleUpdateStatus = async (
    orderId: number,
    status: string
  ): Promise<boolean> => {
    addLoadingId(orderId);
    try {
      const res = await updateOrderStatus(orderId, status);
      if ("error" in res && res.error) {
        toast.error(<FluviToast type="error" msg={res.error} />);
        return false;
      }

      const serverDeliveredAt =
        "deliveredAt" in res && typeof res.deliveredAt === "string"
          ? res.deliveredAt
          : undefined;

      toast.success(
        <FluviToast type="success" msg="Estado actualizado exitosamente" />
      );
      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId
            ? {
                ...o,
                status: status as Order["status"],
                deliveredAt:
                  status === "DELIVERED"
                    ? (serverDeliveredAt ?? new Date().toISOString())
                    : o.deliveredAt,
              }
            : o
        )
      );
      window.dispatchEvent(
        new CustomEvent("orderSilenced", {
          detail: { id: orderId, status },
        })
      );
      return true;
    } catch {
      toast.error(<FluviToast type="error" msg="Error al actualizar pedido" />);
      return false;
    } finally {
      removeLoadingId(orderId);
    }
  };

  const handleCancelConfirm = async (orderId: number, reason?: string) => {
    const previousStatus = cancelTargetOrder?.status;
    addLoadingId(orderId);
    try {
      const res = await cancelOrder(orderId, reason);
      if ("error" in res && res.error) {
        toast.error(<FluviToast type="error" msg={res.error} />);
        return;
      }

      const trimmedReason = reason?.trim().slice(0, 200) || null;
      const serverCancelReason =
        "cancelReason" in res && typeof res.cancelReason === "string"
          ? res.cancelReason
          : undefined;
      const serverCancelledAt =
        "cancelledAt" in res && typeof res.cancelledAt === "string"
          ? res.cancelledAt
          : undefined;

      setOrders((prev) =>
        prev.map((o) => {
          if (o.id !== orderId) return o;
          return {
            ...o,
            status: "CANCELLED",
            cancelReason:
              serverCancelReason !== undefined
                ? serverCancelReason
                : (trimmedReason ?? o.cancelReason ?? null),
            cancelledAt: serverCancelledAt ?? new Date().toISOString(),
          };
        })
      );

      setStockErrors((prev) => {
        if (!(orderId in prev)) return prev;
        const next = { ...prev };
        delete next[orderId];
        return next;
      });

      window.dispatchEvent(
        new CustomEvent("orderSilenced", {
          detail: { id: orderId, status: "CANCELLED" },
        })
      );

      toast.success(
        <FluviToast
          type="success"
          msg={
            previousStatus === "CONFIRMED"
              ? "Pedido cancelado e inventario restaurado"
              : "Pedido rechazado exitosamente"
          }
        />
      );

      setCancelTargetOrderId(null);
      if (selectedOrderId === orderId) {
        setDrawerOpen(false);
      }
    } catch {
      toast.error(<FluviToast type="error" msg="Error al cancelar el pedido" />);
    } finally {
      removeLoadingId(orderId);
    }
  };

  const handleSelectOrder = (order: Order) => {
    setSelectedOrderId(order.id);
    setDrawerOpen(true);
    window.dispatchEvent(
      new CustomEvent("orderSilenced", { detail: { id: order.id } })
    );
  };

  const activeCount = orders.filter(
    (o) => o.status === "PENDING" || o.status === "CONFIRMED"
  ).length;

  // Filtrado según pestaña seleccionada (las de estado filtran sobre lo cargado)
  const filteredOrders = orders.filter((order) => {
    if (activeTab === "ACTIVE") {
      return order.status === "PENDING" || order.status === "CONFIRMED";
    }
    if (activeTab === "HISTORY") return true;
    return order.status === activeTab;
  });

  // Para "Activos", orden FIFO estricto (más antiguo → más reciente)
  const activeOrdersFifo =
    activeTab === "ACTIVE"
      ? [...filteredOrders].sort((a, b) => {
          const diff =
            new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
          return diff !== 0 ? diff : a.id - b.id;
        })
      : [];

  // Para las demás pestañas (incluyendo Historial), agrupar por día en la zona del negocio (descendente)
  const groupedOrders: Record<string, Order[]> = {};
  if (activeTab !== "ACTIVE") {
    const sortedDesc = [...filteredOrders].sort((a, b) => {
      const diff =
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      return diff !== 0 ? diff : b.id - a.id;
    });
    sortedDesc.forEach((order) => {
      const dateStr = getDateKeyInTimezone(order.createdAt, businessTimezone);
      if (!dateStr) return;
      if (!groupedOrders[dateStr]) {
        groupedOrders[dateStr] = [];
      }
      groupedOrders[dateStr].push(order);
    });
  }

  const sortedDates = Object.keys(groupedOrders).sort((a, b) =>
    b.localeCompare(a)
  );

  const referenceDate = now !== null ? new Date(now) : new Date();
  const getGroupLabel = (dateStr: string) =>
    getGroupDateLabel(dateStr, businessTimezone, referenceDate);

  const renderOrderCard = (order: Order) => (
    <OrderCard
      key={order.id}
      order={order}
      now={now}
      timezone={businessTimezone}
      isLoading={loadingIds.has(order.id)}
      stockError={stockErrors[order.id] ?? null}
      onDismissStockError={() =>
        setStockErrors((prev) => {
          if (!(order.id in prev)) return prev;
          const next = { ...prev };
          delete next[order.id];
          return next;
        })
      }
      handleConfirm={handleConfirm}
      handleUpdateStatus={handleUpdateStatus}
      onRequestCancel={() => setCancelTargetOrderId(order.id)}
      onSelect={() => handleSelectOrder(order)}
    />
  );

  const tabs: Array<{
    key: OrderTab;
    label: string;
    count?: number;
    color?: string;
  }> = [
    {
      key: "ACTIVE",
      label: "Activos",
      count: activeCount,
      color: "bg-red-100 text-red-800",
    },
    {
      key: "PENDING",
      label: "Pendientes",
      count: orders.filter((o) => o.status === "PENDING").length,
      color: "bg-amber-100 text-amber-800",
    },
    {
      key: "CONFIRMED",
      label: "En Cocina",
      count: orders.filter((o) => o.status === "CONFIRMED").length,
      color: "bg-blue-100 text-blue-800",
    },
    {
      key: "DELIVERED",
      label: "Entregados",
      count: orders.filter((o) => o.status === "DELIVERED").length,
      color: "bg-emerald-100 text-emerald-800",
    },
    {
      key: "CANCELLED",
      label: "Cancelados",
      count: orders.filter((o) => o.status === "CANCELLED").length,
      color: "bg-rose-100 text-rose-800",
    },
    {
      key: "HISTORY",
      label: "Historial",
      count: hasLoadedHistory ? orders.length : undefined,
      color: "bg-gray-100 text-gray-700",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <h2 className="text-2xl font-black text-gray-800">
          Listado de Pedidos
        </h2>
      </div>

      {/* Pestañas de Filtro Rápido */}
      <div className="flex flex-wrap gap-2 pb-2 border-b border-gray-100">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => handleSelectTab(tab.key)}
              className={`px-4 py-2 text-sm font-bold rounded-xl transition-all flex items-center gap-2 border cursor-pointer ${
                isActive
                  ? "bg-[#E20A33] border-[#E20A33] text-white shadow-md shadow-red-200"
                  : "bg-white border-gray-200 text-gray-600 hover:bg-gray-50"
              }`}
            >
              {tab.key === "HISTORY" && <History size={15} />}
              <span>{tab.label}</span>
              {typeof tab.count === "number" && (
                <span
                  className={`text-xs px-2 py-0.5 rounded-full font-bold ${
                    isActive
                      ? "bg-white/20 text-white"
                      : tab.color || "bg-gray-100 text-gray-700"
                  }`}
                >
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Estado de error de carga */}
      {loadError && orders.length === 0 && activeTab !== "HISTORY" ? (
        <Box className="py-16 px-6 text-center bg-white rounded-2xl border border-rose-200 space-y-4">
          <div className="flex justify-center">
            <div className="p-3 rounded-full bg-rose-50 text-rose-600">
              <AlertTriangle size={28} />
            </div>
          </div>
          <div className="space-y-1">
            <Typography className="font-bold text-gray-800">
              No pudimos cargar los pedidos
            </Typography>
            <Typography variant="body2" className="text-gray-500">
              {loadError}
            </Typography>
          </div>
          <Button
            variant="contained"
            startIcon={<RefreshCw size={16} />}
            onClick={() => void refetchOrders(true)}
            disabled={isRetrying}
            sx={{
              bgcolor: "brand.primary",
              borderRadius: 3,
              px: 3,
              textTransform: "none",
              fontWeight: "bold",
              "&:hover": { bgcolor: "brand.hover" },
            }}
          >
            {isRetrying ? "Reintentando..." : "Reintentar"}
          </Button>
        </Box>
      ) : (
        <>
          {loadError && activeTab !== "HISTORY" && (
            <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 bg-rose-50 border border-rose-200 rounded-2xl text-sm text-rose-800">
              <div className="flex items-center gap-2 font-medium">
                <AlertTriangle size={16} className="text-rose-600 shrink-0" />
                <span>{loadError}</span>
              </div>
              <Button
                size="small"
                variant="outlined"
                color="error"
                startIcon={<RefreshCw size={14} />}
                onClick={() => void refetchOrders(true)}
                disabled={isRetrying}
                sx={{
                  textTransform: "none",
                  fontWeight: "bold",
                  borderRadius: 2,
                }}
              >
                {isRetrying ? "Reintentando..." : "Reintentar"}
              </Button>
            </div>
          )}

          {historyError && activeTab === "HISTORY" && (
            <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 bg-rose-50 border border-rose-200 rounded-2xl text-sm text-rose-800">
              <div className="flex items-center gap-2 font-medium">
                <AlertTriangle size={16} className="text-rose-600 shrink-0" />
                <span>{historyError}</span>
              </div>
              <Button
                size="small"
                variant="outlined"
                color="error"
                startIcon={<RefreshCw size={14} />}
                onClick={() =>
                  void loadHistoryPage(
                    hasLoadedHistory ? historyPage + 1 : 1
                  )
                }
                disabled={isLoadingHistory}
                sx={{
                  textTransform: "none",
                  fontWeight: "bold",
                  borderRadius: 2,
                }}
              >
                {isLoadingHistory ? "Cargando..." : "Reintentar"}
              </Button>
            </div>
          )}

          {/* Listado */}
          <div className="space-y-8">
            {activeTab === "ACTIVE" ? (
              activeOrdersFifo.length > 0 ? (
                <div className="space-y-4">
                  <div className="flex justify-between items-center py-2.5 px-4 bg-gray-50 border border-gray-100 rounded-2xl">
                    <span className="font-bold text-gray-700 text-sm">
                      Cola de cocina (más antiguos primero)
                    </span>
                    <span className="bg-white border border-gray-200/60 px-2.5 py-1 rounded-lg text-xs font-bold text-gray-500">
                      {activeOrdersFifo.length}{" "}
                      {activeOrdersFifo.length === 1 ? "activo" : "activos"}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 gap-4">
                    {activeOrdersFifo.map(renderOrderCard)}
                  </div>
                </div>
              ) : (
                <Box className="py-20 text-center bg-white rounded-2xl border border-gray-100">
                  <Typography className="text-gray-400">
                    No hay pedidos activos en este momento.
                  </Typography>
                </Box>
              )
            ) : activeTab === "HISTORY" &&
              isLoadingHistory &&
              !hasLoadedHistory ? (
              <Box className="py-20 text-center bg-white rounded-2xl border border-gray-100 flex flex-col items-center gap-3">
                <Loader2 size={28} className="animate-spin text-brand-primary" />
                <Typography className="text-gray-500 font-medium">
                  Cargando historial de pedidos...
                </Typography>
              </Box>
            ) : sortedDates.length > 0 ? (
              <>
                {sortedDates.map((dateStr) => {
                  const dayOrders = groupedOrders[dateStr];
                  const dayTotal = dayOrders.reduce(
                    (sum, o) => sum + o.total,
                    0
                  );

                  return (
                    <div key={dateStr} className="space-y-4">
                      {/* Separador de Fecha con Contadores */}
                      <div className="flex justify-between items-center py-2.5 px-4 bg-gray-50 border border-gray-100 rounded-2xl">
                        <span className="font-bold text-gray-700 capitalize text-sm">
                          {getGroupLabel(dateStr)}
                        </span>
                        <div className="flex gap-2 text-xs font-bold text-gray-500">
                          <span className="bg-white border border-gray-200/60 px-2.5 py-1 rounded-lg">
                            {dayOrders.length}{" "}
                            {dayOrders.length === 1 ? "pedido" : "pedidos"}
                          </span>
                          <span className="bg-white border border-gray-200/60 px-2.5 py-1 rounded-lg text-brand-primary">
                            Total: ${dayTotal.toLocaleString()}
                          </span>
                        </div>
                      </div>

                      {/* Pedidos del Día */}
                      <div className="grid grid-cols-1 gap-4">
                        {dayOrders.map(renderOrderCard)}
                      </div>
                    </div>
                  );
                })}

                {activeTab === "HISTORY" && historyHasMore && (
                  <div className="flex justify-center pt-2">
                    <Button
                      variant="outlined"
                      onClick={() => void loadHistoryPage(historyPage + 1)}
                      disabled={isLoadingHistory}
                      startIcon={
                        isLoadingHistory ? (
                          <Loader2 size={16} className="animate-spin" />
                        ) : (
                          <History size={16} />
                        )
                      }
                      sx={{
                        borderRadius: 3,
                        px: 4,
                        py: 1,
                        textTransform: "none",
                        fontWeight: "bold",
                        borderColor: "#d1d5db",
                        color: "#374151",
                        "&:hover": {
                          borderColor: "#9ca3af",
                          bgcolor: "#f9fafb",
                        },
                      }}
                    >
                      {isLoadingHistory ? "Cargando más..." : "Cargar más"}
                    </Button>
                  </div>
                )}
              </>
            ) : (
              <Box className="py-20 text-center bg-white rounded-2xl border border-gray-100 space-y-3">
                <Typography className="text-gray-400">
                  No hay pedidos registrados en este estado.
                </Typography>
                {(activeTab === "DELIVERED" || activeTab === "CANCELLED") &&
                  !hasLoadedHistory && (
                    <Button
                      variant="outlined"
                      size="small"
                      startIcon={<History size={15} />}
                      onClick={() => handleSelectTab("HISTORY")}
                      sx={{
                        borderRadius: 2.5,
                        textTransform: "none",
                        fontWeight: "bold",
                      }}
                    >
                      Cargar historial
                    </Button>
                  )}
              </Box>
            )}
          </div>
        </>
      )}

      {/* Drawer Lateral del Detalle del Pedido */}
      <OrderDetailsDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        order={selectedOrder}
        isLoading={
          selectedOrder ? loadingIds.has(selectedOrder.id) : false
        }
        stockError={
          selectedOrder ? (stockErrors[selectedOrder.id] ?? null) : null
        }
        handleConfirm={handleConfirm}
        handleUpdateStatus={handleUpdateStatus}
        onRequestCancel={(order) => setCancelTargetOrderId(order.id)}
      />

      {/* Diálogo MUI para Rechazar / Cancelar con motivo opcional */}
      <CancelOrderDialog
        open={cancelTargetOrder !== null}
        order={cancelTargetOrder}
        isLoading={
          cancelTargetOrder ? loadingIds.has(cancelTargetOrder.id) : false
        }
        onClose={() => setCancelTargetOrderId(null)}
        onConfirm={handleCancelConfirm}
      />
    </div>
  );
}

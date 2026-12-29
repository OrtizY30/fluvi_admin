"use client";

import { useState, useEffect, useCallback, useRef, type ReactNode } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import type { MethodsApiResponseType, Order } from "@/src/schemas";
import {
  Check,
  AlertTriangle,
  CheckSquare,
  XCircle,
  RefreshCw,
  StickyNote,
  X,
  History,
  Search,
  ClipboardList,
  Eye,
  ChefHat,
  Clock,
  Wallet,
  ListChecks,
  Trash2,
} from "lucide-react";
import {
  confirmOrder,
  updateOrderStatus,
  cancelOrder,
  deleteOrders,
  getOrders,
  snoozeOrderAlert,
  updateOrderPayment,
  MissingStockItem,
} from "@/actions/orders/order-actions";
import { useBusinessStore } from "@/store/useBusinessStore";
import { toast } from "@/src/lib/toast";
import { FluviToast } from "../ui/FluviToast";
import OrderDetailsDrawer from "./OrderDetailsDrawer";
import CancelOrderDialog from "./CancelOrderDialog";
import DeleteOrdersDialog from "./DeleteOrdersDialog";
import { getSocketConnected } from "../admin/SocketNotifier";
import {
  Badge,
  Button,
  PageHeader,
  SelectField,
  Tabs,
  TextField,
  cn,
} from "@/components/ui/fluvi";
import {
  formatTimeInTimezone,
  getDateKeyInTimezone,
  getGroupDateLabel,
  getOrderItemModifiers,
  getOrderItemProductName,
  getOrderItemVariantName,
  getOrderTicketLabel,
  getSafeTimezone,
} from "./order-utils";
import { ORDER_STATUS_META, isActiveStatus, isLate } from "./order-status";
import { awaitsPayment, paymentBadge, proofWhatsappUrl } from "./order-payment";
import ProofActions from "./ProofActions";
import DialogShell from "@/components/inventory/DialogShell";
import PushSettings from "@/components/notifications/PushSettings";
import { useUserStore } from "@/store/useUserStore";

type OrderTab =
  | "ACTIVE"
  | "PENDING"
  | "CONFIRMED"
  | "PREPARING"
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
  paymentMethods?: MethodsApiResponseType;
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

function getInitials(name?: string | null): string {
  const clean = (name ?? "").trim();
  if (!clean) return "C";
  const parts = clean.split(/\s+/).filter(Boolean);
  return parts
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

const money = (value: number) => `$${value.toLocaleString("es-CO")}`;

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
  proofUrl,
  onPayment,
  onSnooze,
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
  proofUrl: string | null;
  onPayment: (action: "requested" | "paid" | "unpaid") => void;
  onSnooze: () => void;
}) {
  const active = isActiveStatus(order.status);
  const status = ORDER_STATUS_META[order.status];
  const payment = paymentBadge(order);

  // Espera total del cliente: desde que entró el pedido hasta que se entrega
  const createdMs = new Date(order.createdAt).getTime();
  const waitMinutes =
    now !== null && Number.isFinite(createdMs) ? Math.max(0, Math.floor((now - createdMs) / 60000)) : 0;
  const late = now !== null && isLate(order, now);
  const waitTone = waitMinutes >= 15 ? "text-danger" : waitMinutes >= 10 ? "text-warning" : "text-ink-secondary";

  const itemsCount = order.items.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <article
      className={cn(
        "flex flex-col gap-2.5 rounded-lg bg-surface-card p-3 transition-shadow hover:shadow-card md:gap-3.5 md:p-4",
        late ? "border-[1.5px] border-danger" : "border border-line",
      )}
    >
      {/* Encabezado */}
      <header className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <h3 className="text-base font-extrabold text-ink">
            {getOrderTicketLabel(order)}
          </h3>
          <Badge tone={status.tone}>{status.label}</Badge>
          {order.tableName && <Badge tone="ink" dot={false}>{order.tableName}</Badge>}
          {payment && <Badge tone={payment.tone}>{payment.label}</Badge>}
        </div>
        <span className="shrink-0 text-xs font-semibold text-ink-secondary">
          {formatTimeInTimezone(order.createdAt, timezone)}
        </span>
      </header>

      {/* Tiempo de espera */}
      {active && now !== null && (
        <div className="flex min-h-5 items-center justify-between gap-2">
          <span className={cn("flex items-center gap-1.5 text-xs font-bold", waitTone)}>
            {late ? <AlertTriangle className="size-3.5 shrink-0" /> : <Clock className="size-3.5 shrink-0" />}
            {formatElapsedText(waitMinutes)}
            {late && " · dale prioridad"}
          </span>
          {late && (
            <Button variant="ghost" size="sm" onClick={onSnooze} disabled={isLoading}>
              Posponer 5 min
            </Button>
          )}
        </div>
      )}

      {/* Cliente */}
      <div className="flex items-center gap-3">
        <span className="hidden size-9 shrink-0 items-center justify-center rounded-full bg-brand-soft text-xs font-extrabold text-brand-primary md:flex">
          {getInitials(order.customerName)}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-bold text-ink">
            {order.customerName || "Cliente"}
          </p>
          {(order.customerPhone || order.address) && (
            <p className="truncate text-xs text-ink-secondary">
              {[order.customerPhone, order.address].filter(Boolean).join(" · ")}
            </p>
          )}
        </div>
        {order.branch?.name && (
          <Badge tone="neutral" dot={false} className="max-w-[40%] truncate">
            {order.branch.name}
          </Badge>
        )}
      </div>

      {/* Ítems del pedido visibles directamente en la tarjeta para cocina */}
      {order.items.length > 0 && (
        <ul className="flex flex-col gap-1.5 border-t border-line pt-2.5">
          {order.items.map((item, idx) => {
            const productName = getOrderItemProductName(item);
            const variantName = getOrderItemVariantName(item);
            const modifiers = getOrderItemModifiers(item);
            const extra = [
              variantName,
              ...modifiers.map((mod) => `+ ${mod.name}`),
            ].filter(Boolean);

            return (
              <li
                key={item.id ?? `${item.productId ?? "deleted"}-${idx}`}
                className="flex items-start gap-2 text-sm"
              >
                <span className="w-7 shrink-0 font-extrabold text-brand-primary">
                  {item.quantity}×
                </span>
                <div className="min-w-0">
                  <span className="font-semibold text-ink">{productName}</span>
                  {extra.length > 0 && (
                    <p className="text-xs text-ink-secondary">{extra.join(" · ")}</p>
                  )}
                  {item.notes && (
                    <p className="mt-0.5 text-xs font-semibold text-warning">
                      Nota: {item.notes}
                    </p>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {/* Notas del pedido */}
      {order.notes && (
        <div className="flex items-start gap-2 rounded-sm bg-surface-muted px-3 py-2.5 text-xs text-ink">
          <StickyNote className="mt-0.5 size-3.5 shrink-0 text-ink-secondary" />
          <p className="min-w-0 whitespace-pre-line">
            <span className="mr-1 font-bold">Nota:</span>
            {order.notes}
          </p>
        </div>
      )}

      {/* Motivo de cancelación (R5) */}
      {order.cancelReason && (
        <div className="flex items-start gap-2 rounded-sm bg-danger-soft px-3 py-2.5 text-xs text-danger">
          <XCircle className="mt-0.5 size-3.5 shrink-0" />
          <p className="min-w-0 whitespace-pre-line">
            <span className="mr-1 font-bold">Motivo de cancelación:</span>
            {order.cancelReason}
          </p>
        </div>
      )}

      {/* Error de stock insuficiente C4 listando insumos faltantes */}
      {stockError && stockError.missing.length > 0 && (
        <div className="flex flex-col gap-1.5 rounded-sm bg-danger-soft px-3 py-2.5 text-danger">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-bold">
              <AlertTriangle className="size-3.5 shrink-0" />
              <span>{stockError.error}</span>
            </div>
            <button
              type="button"
              onClick={onDismissStockError}
              aria-label="Cerrar aviso de stock"
              className="cursor-pointer rounded-full p-0.5 hover:bg-white/60"
            >
              <X className="size-3.5" />
            </button>
          </div>
          <ul className="list-disc space-y-0.5 pl-5 text-xs">
            {stockError.missing.map((m, idx) => (
              <li key={`${m.ingredient}-${idx}`}>
                <span className="font-semibold">{m.ingredient}:</span> requiere{" "}
                {m.required}, disponible {m.available}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Pie: resumen + total */}
      <div className="mt-auto flex items-end justify-between gap-3 border-t border-line pt-2.5">
        <div className="min-w-0">
          <p className="truncate text-xs text-ink-secondary">
            {itemsCount} {itemsCount === 1 ? "producto" : "productos"}
            {order.paymentMethod ? ` · ${order.paymentMethod}` : ""}
          </p>
          <p className="text-lg font-extrabold text-ink">{money(order.total)}</p>
        </div>
        <Button
          variant="ghost"
          size="sm"
          icon={<Eye className="size-4" />}
          onClick={onSelect}
        >
          Ver detalle
        </Button>
      </div>

      {awaitsPayment(order) && (
        <ProofActions
          url={proofUrl}
          requested={Boolean(order.proofRequestedAt)}
          disabled={isLoading}
          onRequested={() => onPayment("requested")}
          onPaid={() => onPayment("paid")}
        />
      )}

      {active && (
        <div className="grid grid-cols-[1fr_1.6fr] gap-2">
          <Button variant="secondary" fullWidth onClick={onRequestCancel} disabled={isLoading}>
            {order.status === "PENDING" ? "Rechazar" : "Cancelar"}
          </Button>
          {order.status === "PENDING" ? (
            <Button
              fullWidth
              icon={<Check className="size-4" />}
              onClick={() => handleConfirm(order.id)}
              loading={isLoading}
            >
              Tomar pedido
            </Button>
          ) : order.status === "CONFIRMED" ? (
            <Button
              fullWidth
              icon={<ChefHat className="size-4" />}
              onClick={() => handleUpdateStatus(order.id, "PREPARING")}
              loading={isLoading}
            >
              Pasar a cocina
            </Button>
          ) : (
            <Button
              fullWidth
              icon={<CheckSquare className="size-4" />}
              onClick={() => handleUpdateStatus(order.id, "DELIVERED")}
              loading={isLoading}
            >
              Entregar
            </Button>
          )}
        </div>
      )}
    </article>
  );
}

function StateBox({
  icon,
  tone = "neutral",
  title,
  description,
  action,
}: {
  icon: ReactNode;
  tone?: "neutral" | "danger";
  title: string;
  description?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-lg border border-line bg-surface-card px-4 py-10 text-center md:px-6 md:py-16">
      <span
        className={cn(
          "flex size-12 items-center justify-center rounded-full",
          tone === "danger" ? "bg-danger-soft text-danger" : "bg-surface-muted text-ink-secondary",
        )}
      >
        {icon}
      </span>
      <div className="space-y-1">
        <p className="font-bold text-ink">{title}</p>
        {description && <p className="text-sm text-ink-secondary">{description}</p>}
      </div>
      {action}
    </div>
  );
}

function InlineError({
  message,
  actionLabel,
  onAction,
  disabled,
}: {
  message: string;
  actionLabel: string;
  onAction: () => void;
  disabled?: boolean;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-md bg-danger-soft px-4 py-3 text-sm text-danger">
      <div className="flex items-center gap-2 font-semibold">
        <AlertTriangle className="size-4 shrink-0" />
        <span>{message}</span>
      </div>
      <Button
        variant="secondary"
        size="sm"
        icon={<RefreshCw className="size-3.5" />}
        onClick={onAction}
        disabled={disabled}
      >
        {actionLabel}
      </Button>
    </div>
  );
}

export default function OrderList({
  initialOrders,
  initialError = null,
  paymentMethods = [],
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
  const businessName = useBusinessStore((state) => state.business?.name);
  const country = useUserStore((state) => state.user?.country);

  // ?pedido=ID (aviso, notificación o inicio): abre el detalle y limpia la dirección
  const router = useRouter();
  const linkedOrderId = Number(useSearchParams().get("pedido")) || null;
  useEffect(() => {
    if (!linkedOrderId) return;
    setSelectedOrderId(linkedOrderId);
    setDrawerOpen(true);
    window.dispatchEvent(new CustomEvent("orderSilenced", { detail: { id: linkedOrderId } }));
    router.replace("/admin/lista-pedidos", { scroll: false });
  }, [linkedOrderId, router]);

  // Pedido sin pago confirmado que se intenta tomar
  const [unpaidOrderId, setUnpaidOrderId] = useState<number | null>(null);

  // Borrar pedidos de prueba: null = sin modo selección
  const [selection, setSelection] = useState<Set<number> | null>(null);
  const [deleteIds, setDeleteIds] = useState<number[]>([]);
  const [isDeleting, setIsDeleting] = useState(false);

  const removeOrders = useCallback((ids: number[]) => {
    const gone = new Set(ids);
    setOrders((prev) => prev.filter((o) => !gone.has(o.id)));
    setSelection((prev) => prev && new Set([...prev].filter((id) => !gone.has(id))));
    // El historial se corre hacia atrás: se vuelve a pedir desde antes para no saltarse pedidos.
    setHistoryPage((page) => Math.max(0, page - Math.ceil(ids.length / 50)));
  }, []);

  useEffect(() => {
    const onDeleted = (e: Event) => removeOrders((e as CustomEvent<{ ids: number[] }>).detail.ids);
    window.addEventListener("ordersDeleted", onDeleted);
    return () => window.removeEventListener("ordersDeleted", onDeleted);
  }, [removeOrders]);

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      const res = await deleteOrders(deleteIds);
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      const n = res.data.ids.length;
      window.dispatchEvent(new CustomEvent("ordersDeleted", { detail: { ids: deleteIds } }));
      res.data.ids.forEach((id) => window.dispatchEvent(new CustomEvent("orderSilenced", { detail: { id, status: "CANCELLED" } })));
      toast.success(n === 1 ? "Pedido eliminado" : `${n} pedidos eliminados`);
      if (selectedOrderId !== null && deleteIds.includes(selectedOrderId)) setDrawerOpen(false);
      setDeleteIds([]);
      setSelection(null);
    } catch {
      toast.error("No se pudieron eliminar los pedidos");
    } finally {
      setIsDeleting(false);
    }
  };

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
        } & Partial<Order>>
      ).detail;
      if (!detail || typeof detail.id !== "number" || !detail.status) return;
      setOrders((prev) =>
        prev.map((o) => {
          if (o.id !== detail.id) return o;
          return {
            ...o,
            ...detail,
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
          msg="Pedido tomado e inventario actualizado"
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
      toast.error(<FluviToast type="error" msg="Error al tomar el pedido" />);
      return false;
    } finally {
      removeLoadingId(orderId);
    }
  };

  // Con transferencia sin comprobante se puede tomar igual, pero primero se advierte
  const requestConfirm = async (orderId: number): Promise<boolean> => {
    const order = orders.find((o) => o.id === orderId);
    if (order && awaitsPayment(order)) {
      setUnpaidOrderId(orderId);
      return false;
    }
    return handleConfirm(orderId);
  };

  const applyPatch = async (orderId: number, request: ReturnType<typeof snoozeOrderAlert>, success?: string) => {
    addLoadingId(orderId);
    try {
      const res = await request;
      if ("error" in res) {
        toast.error(res.error);
        return;
      }
      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, ...res.patch } : o)));
      window.dispatchEvent(new CustomEvent("orderSilenced", { detail: { id: orderId } }));
      if (success) toast.success(success);
    } finally {
      removeLoadingId(orderId);
    }
  };

  const handlePayment = (orderId: number, action: "requested" | "paid" | "unpaid") =>
    void applyPatch(
      orderId,
      updateOrderPayment(orderId, action),
      action === "paid" ? "Marcado como pagado" : action === "unpaid" ? "Pago pendiente de nuevo" : undefined
    );

  const proofUrlFor = (order: Order) =>
    awaitsPayment(order) ? proofWhatsappUrl(order, paymentMethods, { name: businessName, country }) : null;

  const unpaidOrder = unpaidOrderId !== null ? (orders.find((o) => o.id === unpaidOrderId) ?? null) : null;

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
        <FluviToast type="success" msg={status === "PREPARING" ? "Pedido en cocina" : "Pedido entregado"} />
      );
      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId
            ? {
                ...o,
                status: status as Order["status"],
                preparingAt: res.preparingAt ?? o.preparingAt,
                alertSnoozedUntil: res.alertSnoozedUntil ?? o.alertSnoozedUntil,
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
            previousStatus !== "PENDING"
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

  // Estado del socket para la pill "Recibiendo pedidos en vivo"
  const [socketLive, setSocketLive] = useState(false);
  useEffect(() => {
    setSocketLive(getSocketConnected());
    const onStatus = (e: Event) => {
      const detail = (e as CustomEvent<{ connected?: boolean }>).detail;
      setSocketLive(Boolean(detail?.connected));
    };
    window.addEventListener("socketStatus", onStatus);
    return () => window.removeEventListener("socketStatus", onStatus);
  }, []);

  // Búsqueda y filtro por tienda (en cliente, sobre lo cargado)
  const [searchTerm, setSearchTerm] = useState("");
  const [branchFilter, setBranchFilter] = useState<string>("ALL");

  const branchOptions = Array.from(
    new Map(
      orders
        .filter((o) => o.branch?.id != null && o.branch?.name)
        .map((o) => [String(o.branch!.id), o.branch!.name] as const)
    ).entries()
  );

  const scopedOrders =
    branchFilter === "ALL"
      ? orders
      : orders.filter((o) => String(o.branch?.id ?? o.branchId ?? "") === branchFilter);

  const normalizedSearch = searchTerm.trim().toLowerCase();
  const matchesSearch = (order: Order) => {
    if (!normalizedSearch) return true;
    const ticket = order.ticketNumber ? String(order.ticketNumber) : "";
    const haystack = [
      ticket,
      ticket.padStart(2, "0"),
      String(order.id),
      order.customerName ?? "",
      order.customerPhone ?? "",
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(normalizedSearch.replace(/^#/, ""));
  };

  const activeCount = scopedOrders.filter((o) => isActiveStatus(o.status)).length;

  // Filtrado según pestaña seleccionada (las de estado filtran sobre lo cargado)
  const filteredOrders = scopedOrders.filter((order) => {
    if (!matchesSearch(order)) return false;
    if (activeTab === "ACTIVE") {
      return isActiveStatus(order.status);
    }
    if (activeTab === "HISTORY") return true;
    return order.status === activeTab;
  });

  // "Activos": primero los que llevan demasiada espera, luego del más antiguo al más reciente
  const activeOrdersFifo =
    activeTab === "ACTIVE"
      ? [...filteredOrders].sort((a, b) => {
          const lateDiff = now !== null ? Number(isLate(b, now)) - Number(isLate(a, now)) : 0;
          if (lateDiff !== 0) return lateDiff;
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

  const toggleSelected = (id: number) =>
    setSelection((prev) => {
      const next = new Set(prev);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  const visibleIds = filteredOrders.map((o) => o.id);
  // Solo cuenta lo que se está viendo: nada se borra por estar marcado en otra pestaña.
  const chosenIds = selection ? visibleIds.filter((id) => selection.has(id)) : [];

  const renderOrderCard = (order: Order) => {
    if (!selection) return orderCard(order);
    const checked = selection.has(order.id);
    return (
      <div key={order.id} className={cn("relative rounded-lg", checked && "ring-2 ring-brand-primary")}>
        <div inert className="h-full [&>article]:h-full">{orderCard(order)}</div>
        <button
          type="button"
          role="checkbox"
          aria-checked={checked}
          aria-label={`Seleccionar ${getOrderTicketLabel(order)}`}
          onClick={() => toggleSelected(order.id)}
          className={cn("absolute inset-0 cursor-pointer rounded-lg", checked ? "bg-brand-primary/5" : "bg-surface-page/40")}
        >
          <span
            className={cn(
              "absolute right-3 top-10 flex size-7 items-center justify-center rounded-full border-2",
              checked ? "border-brand-primary bg-brand-primary text-white" : "border-line-strong bg-surface-card",
            )}
          >
            {checked && <Check className="size-4" strokeWidth={3} />}
          </span>
        </button>
      </div>
    );
  };

  const orderCard = (order: Order) => (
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
      handleConfirm={(id) => void requestConfirm(id)}
      handleUpdateStatus={handleUpdateStatus}
      proofUrl={proofUrlFor(order)}
      onPayment={(action) => handlePayment(order.id, action)}
      onSnooze={() => void applyPatch(order.id, snoozeOrderAlert(order.id), "Te avisamos en 5 min")}
      onRequestCancel={() => setCancelTargetOrderId(order.id)}
      onSelect={() => handleSelectOrder(order)}
    />
  );

  const tabs: Array<{ key: OrderTab; label: string; count?: number; icon?: ReactNode }> = [
    { key: "ACTIVE", label: "Activos", count: activeCount },
    {
      key: "PENDING",
      label: "Nuevos",
      count: scopedOrders.filter((o) => o.status === "PENDING").length,
    },
    {
      key: "CONFIRMED",
      label: "Tomados",
      count: scopedOrders.filter((o) => o.status === "CONFIRMED").length,
    },
    {
      key: "PREPARING",
      label: "En cocina",
      count: scopedOrders.filter((o) => o.status === "PREPARING").length,
    },
    {
      key: "DELIVERED",
      label: "Entregados",
      count: scopedOrders.filter((o) => o.status === "DELIVERED").length,
    },
    {
      key: "CANCELLED",
      label: "Cancelados",
      count: scopedOrders.filter((o) => o.status === "CANCELLED").length,
    },
    {
      key: "HISTORY",
      label: "Historial",
      count: hasLoadedHistory ? scopedOrders.length : undefined,
      icon: <History className="size-4" />,
    },
  ];

  const gridClass = "grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-4 xl:grid-cols-3";

  return (
    <div className="flex flex-col gap-3 md:gap-5">
      <PageHeader
        title="Listado de pedidos"
        breadcrumb={{ label: "Pedidos" }}
        subtitle="Los que más esperan van primero"
        actions={<PushSettings />}
      />

      {/* Pestañas con contadores */}
      <Tabs
        items={tabs}
        value={activeTab}
        onChange={(key) => handleSelectTab(key as OrderTab)}
      />

      {/* Barra: búsqueda, tienda y estado en vivo */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <TextField
          aria-label="Buscar pedido"
          placeholder="Buscar por ticket, cliente o teléfono"
          icon={<Search className="size-4" />}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="md:max-w-sm"
        />
        {branchOptions.length > 1 && (
          <SelectField
            aria-label="Filtrar por tienda"
            value={branchFilter}
            onChange={(e) => setBranchFilter(e.target.value)}
            className="md:w-56"
          >
            <option value="ALL">Todas las tiendas</option>
            {branchOptions.map(([id, name]) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </SelectField>
        )}
        {!selection && orders.length > 0 && (
          <Button
            variant="secondary"
            size="sm"
            icon={<ListChecks className="size-4" />}
            onClick={() => setSelection(new Set())}
            className="self-start md:self-center"
          >
            Eliminar pedidos de prueba
          </Button>
        )}
        {socketLive && (
          <span className="hidden h-9 items-center gap-2 self-start rounded-full bg-success-soft px-3 text-xs font-bold text-success md:ml-auto md:inline-flex md:self-center">
            <span className="size-2 animate-pulse rounded-full bg-success" />
            Recibiendo pedidos en vivo
          </span>
        )}
      </div>

      {/* Estado de error de carga */}
      {loadError && orders.length === 0 && activeTab !== "HISTORY" ? (
        <StateBox
          tone="danger"
          icon={<AlertTriangle className="size-6" />}
          title="No pudimos cargar los pedidos"
          description={loadError}
          action={
            <Button
              icon={<RefreshCw className="size-4" />}
              onClick={() => void refetchOrders(true)}
              loading={isRetrying}
            >
              {isRetrying ? "Reintentando..." : "Reintentar"}
            </Button>
          }
        />
      ) : (
        <>
          {loadError && activeTab !== "HISTORY" && (
            <InlineError
              message={loadError}
              actionLabel={isRetrying ? "Reintentando..." : "Reintentar"}
              onAction={() => void refetchOrders(true)}
              disabled={isRetrying}
            />
          )}

          {historyError && activeTab === "HISTORY" && (
            <InlineError
              message={historyError}
              actionLabel={isLoadingHistory ? "Cargando..." : "Reintentar"}
              onAction={() =>
                void loadHistoryPage(hasLoadedHistory ? historyPage + 1 : 1)
              }
              disabled={isLoadingHistory}
            />
          )}

          {/* Listado */}
          <div className="flex flex-col gap-8">
            {activeTab === "ACTIVE" ? (
              activeOrdersFifo.length > 0 ? (
                <div className={gridClass}>{activeOrdersFifo.map(renderOrderCard)}</div>
              ) : (
                <StateBox
                  icon={<ClipboardList className="size-6" />}
                  title={normalizedSearch ? "Sin resultados" : "No hay pedidos activos"}
                  description={
                    normalizedSearch
                      ? `Ningún pedido activo coincide con "${searchTerm.trim()}".`
                      : "Cuando entre un pedido nuevo aparecerá aquí al instante."
                  }
                />
              )
            ) : activeTab === "HISTORY" && isLoadingHistory && !hasLoadedHistory ? (
              <div className="flex flex-col gap-4">
                <div className="h-5 w-40 animate-pulse rounded-sm bg-surface-muted" />
                <div className={gridClass}>
                  {[0, 1, 2].map((i) => (
                    <div
                      key={i}
                      className="h-64 animate-pulse rounded-lg border border-line bg-surface-card"
                    />
                  ))}
                </div>
                <p className="text-center text-sm font-semibold text-ink-secondary">
                  Cargando historial de pedidos...
                </p>
              </div>
            ) : sortedDates.length > 0 ? (
              <>
                {sortedDates.map((dateStr) => {
                  const dayOrders = groupedOrders[dateStr];
                  const dayTotal = dayOrders.reduce((sum, o) => sum + o.total, 0);

                  return (
                    <section key={dateStr} className="flex flex-col gap-3">
                      {/* Separador de fecha con contadores */}
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h2 className="text-base font-extrabold capitalize text-ink">
                          {getGroupLabel(dateStr)}
                        </h2>
                        <span className="text-xs font-semibold text-ink-secondary">
                          {dayOrders.length} {dayOrders.length === 1 ? "pedido" : "pedidos"} · Total{" "}
                          <span className="font-bold text-ink">{money(dayTotal)}</span>
                        </span>
                      </div>
                      <div className={gridClass}>{dayOrders.map(renderOrderCard)}</div>
                    </section>
                  );
                })}

                {activeTab === "HISTORY" && historyHasMore && (
                  <div className="flex justify-center pt-2">
                    <Button
                      variant="secondary"
                      onClick={() => void loadHistoryPage(historyPage + 1)}
                      loading={isLoadingHistory}
                      icon={<History className="size-4" />}
                    >
                      {isLoadingHistory ? "Cargando más..." : "Cargar más"}
                    </Button>
                  </div>
                )}
              </>
            ) : (
              <StateBox
                icon={<ClipboardList className="size-6" />}
                title={normalizedSearch ? "Sin resultados" : "No hay pedidos en este estado"}
                description={
                  normalizedSearch
                    ? `Ningún pedido coincide con "${searchTerm.trim()}".`
                    : "Los pedidos aparecerán aquí a medida que cambien de estado."
                }
                action={
                  (activeTab === "DELIVERED" || activeTab === "CANCELLED") &&
                  !hasLoadedHistory ? (
                    <Button
                      variant="secondary"
                      size="sm"
                      icon={<History className="size-4" />}
                      onClick={() => handleSelectTab("HISTORY")}
                    >
                      Cargar historial
                    </Button>
                  ) : undefined
                }
              />
            )}
          </div>
        </>
      )}

      {/* Barra del modo selección */}
      {selection && (
        <div className="sticky bottom-3 z-20 flex flex-wrap items-center gap-2 rounded-lg border border-line bg-surface-card p-3 shadow-overlay">
          <p className="mr-auto text-sm font-bold text-ink">
            {chosenIds.length === 0
              ? "Toca los de prueba"
              : `${chosenIds.length} ${chosenIds.length === 1 ? "seleccionado" : "seleccionados"}`}
          </p>
          <Button variant="ghost" size="sm" onClick={() => setSelection(null)}>
            Salir
          </Button>
          <Button
            variant="secondary"
            size="sm"
            disabled={visibleIds.length === 0}
            onClick={() => setSelection(new Set(chosenIds.length === visibleIds.length ? [] : visibleIds))}
          >
            {chosenIds.length > 0 && chosenIds.length === visibleIds.length ? "Ninguno" : "Todos"}
          </Button>
          <Button
            variant="danger"
            size="sm"
            icon={<Trash2 className="size-4" />}
            disabled={chosenIds.length === 0}
            onClick={() => setDeleteIds(chosenIds)}
          >
            Eliminar
          </Button>
        </div>
      )}

      <DeleteOrdersDialog
        count={deleteIds.length}
        total={money(orders.filter((o) => deleteIds.includes(o.id)).reduce((sum, o) => sum + o.total, 0))}
        loading={isDeleting}
        onClose={() => setDeleteIds([])}
        onConfirm={() => void handleDelete()}
      />

      {/* Drawer lateral del detalle del pedido */}
      <OrderDetailsDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        order={selectedOrder}
        isLoading={selectedOrder ? loadingIds.has(selectedOrder.id) : false}
        stockError={selectedOrder ? (stockErrors[selectedOrder.id] ?? null) : null}
        handleConfirm={requestConfirm}
        proofUrl={selectedOrder ? proofUrlFor(selectedOrder) : null}
        onPayment={(action) => selectedOrder && handlePayment(selectedOrder.id, action)}
        handleUpdateStatus={handleUpdateStatus}
        onRequestCancel={(order) => setCancelTargetOrderId(order.id)}
        onRequestDelete={(order) => setDeleteIds([order.id])}
      />

      {/* Aviso: pago por transferencia sin comprobante */}
      <DialogShell
        open={unpaidOrder !== null}
        onClose={() => setUnpaidOrderId(null)}
        icon={<Wallet className="size-5" />}
        iconTone="warning"
        title="Este pedido aún no está pagado"
        description={
          unpaidOrder
            ? `El cliente eligió ${unpaidOrder.paymentMethod} y falta el comprobante de ${money(unpaidOrder.total)}.`
            : undefined
        }
        footer={
          unpaidOrder && (
            <Button
              variant="ghost"
              onClick={() => {
                setUnpaidOrderId(null);
                void handleConfirm(unpaidOrder.id);
              }}
            >
              Tomar sin pago
            </Button>
          )
        }
      >
        {unpaidOrder && (
          <ProofActions
            url={proofUrlFor(unpaidOrder)}
            requested={Boolean(unpaidOrder.proofRequestedAt)}
            onRequested={() => {
              setUnpaidOrderId(null);
              handlePayment(unpaidOrder.id, "requested");
            }}
            onPaid={() => {
              setUnpaidOrderId(null);
              handlePayment(unpaidOrder.id, "paid");
            }}
          />
        )}
      </DialogShell>

      {/* Diálogo para rechazar / cancelar con motivo opcional */}
      <CancelOrderDialog
        open={cancelTargetOrder !== null}
        order={cancelTargetOrder}
        isLoading={cancelTargetOrder ? loadingIds.has(cancelTargetOrder.id) : false}
        onClose={() => setCancelTargetOrderId(null)}
        onConfirm={handleCancelConfirm}
      />
    </div>
  );
}

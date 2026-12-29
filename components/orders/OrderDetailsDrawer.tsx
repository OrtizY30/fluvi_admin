"use client";

import { useEffect, useState, type ReactNode } from "react";
import {
  Check,
  CheckSquare,
  Trash2,
  ChefHat,
  XCircle,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
  Printer,
  Loader2,
  StickyNote,
} from "lucide-react";
import { Order, OrderStockMovement } from "@/src/schemas";
import {
  getOrderDetail,
  MissingStockItem,
} from "@/actions/orders/order-actions";
import { useBusinessStore } from "@/store/useBusinessStore";
import { Badge, Button, Card, SideDrawer, type BadgeTone } from "@/components/ui/fluvi";
import OrderTicketPrint from "./OrderTicketPrint";
import {
  formatDateInTimezone,
  formatDateTimeInTimezone,
  formatTimeInTimezone,
  getOrderItemModifiers,
  getOrderItemProductName,
  getOrderItemVariantName,
  getOrderTicketLabel,
  getSafeTimezone,
} from "./order-utils";
import { ORDER_STATUS_META } from "./order-status";
import { awaitsPayment, paymentBadge } from "./order-payment";
import ProofActions from "./ProofActions";

type StockErrorInfo = {
  error: string;
  missing: MissingStockItem[];
};

type OrderDetailsDrawerProps = {
  open: boolean;
  onClose: () => void;
  order: Order | null;
  isLoading: boolean;
  stockError?: StockErrorInfo | null;
  handleConfirm: (id: number) => Promise<boolean>;
  handleUpdateStatus: (id: number, status: string) => Promise<boolean>;
  onRequestCancel: (order: Order) => void;
  onRequestDelete: (order: Order) => void;
  proofUrl: string | null;
  onPayment: (action: "requested" | "paid" | "unpaid") => void;
};

type GroupedStockMovement = {
  ingredientName: string;
  quantity: number;
  unit?: string | null;
  totalCost: number;
  hasCost: boolean;
  type: string;
};

function groupStockMovements(
  movements: OrderStockMovement[]
): GroupedStockMovement[] {
  const byKey = new Map<string, GroupedStockMovement>();
  for (const m of movements) {
    const key = `${m.type}::${m.ingredientName}`;
    const existing = byKey.get(key);
    const hasUnitCost = typeof m.unitCost === "number" && Number.isFinite(m.unitCost);
    const movementCost = hasUnitCost ? m.quantity * (m.unitCost as number) : 0;

    if (existing) {
      existing.quantity += m.quantity;
      if (hasUnitCost) {
        existing.totalCost += movementCost;
        existing.hasCost = true;
      }
      if (!existing.unit && m.unit) {
        existing.unit = m.unit;
      }
    } else {
      byKey.set(key, {
        ingredientName: m.ingredientName,
        quantity: m.quantity,
        unit: m.unit ?? null,
        totalCost: movementCost,
        hasCost: hasUnitCost,
        type: m.type,
      });
    }
  }
  return Array.from(byKey.values());
}

function getMovementTypeMeta(type: string): { label: string; tone: BadgeTone } {
  switch (type) {
    case "SALE":
      return { label: "Descontado", tone: "info" };
    case "INVENTORY_IN":
    case "ADJUSTMENT":
      return { label: "Devuelto", tone: "success" };
    case "WASTE":
      return { label: "Merma", tone: "danger" };
    default:
      return { label: type, tone: "neutral" };
  }
}

const money = (value: number) => `$${value.toLocaleString("es-CO")}`;
const formatQty = (q: number) => (Number.isInteger(q) ? String(q) : q.toFixed(1));

function InfoRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 py-1.5 text-sm">
      <span className="shrink-0 text-ink-secondary">{label}</span>
      <span className="min-w-0 text-right font-semibold text-ink">{children}</span>
    </div>
  );
}

function InfoCell({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <p className="text-xs text-ink-secondary">{label}</p>
      <p className="truncate text-sm font-bold text-ink">{children}</p>
    </div>
  );
}

function IngredientRow({
  name,
  quantity,
  badge,
  cost,
}: {
  name: string;
  quantity: string;
  badge?: { label: string; tone: BadgeTone };
  cost?: string;
}) {
  return (
    <li className="flex items-center justify-between gap-2 rounded-sm bg-surface-muted px-3 py-2 text-xs">
      <span className="flex min-w-0 items-center gap-2">
        <span className="truncate font-semibold text-ink">{name}</span>
        {badge && (
          <Badge tone={badge.tone} dot={false}>
            {badge.label}
          </Badge>
        )}
      </span>
      <span className="flex shrink-0 items-center gap-2">
        <span className="font-extrabold text-ink">{quantity}</span>
        {cost && <span className="text-ink-secondary">({cost})</span>}
      </span>
    </li>
  );
}

export default function OrderDetailsDrawer({
  open,
  onClose,
  order,
  isLoading,
  stockError,
  handleConfirm,
  handleUpdateStatus,
  onRequestCancel,
  onRequestDelete,
  proofUrl,
  onPayment,
}: OrderDetailsDrawerProps) {
  const [showProfitability, setShowProfitability] = useState(false);
  const [detailOrder, setDetailOrder] = useState<Order | null>(null);
  const [isLoadingDetail, setIsLoadingDetail] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);

  const business = useBusinessStore((state) => state.business);
  const businessTimezone = getSafeTimezone(business?.timezone);

  useEffect(() => {
    setShowProfitability(false);
  }, [open, order?.id]);

  // Cargar detalle completo (incluyendo stockMovements) al abrir el drawer
  useEffect(() => {
    if (!open || !order?.id) {
      setDetailOrder(null);
      setDetailError(null);
      setIsLoadingDetail(false);
      return;
    }

    let cancelled = false;
    setIsLoadingDetail(true);
    setDetailError(null);

    getOrderDetail(order.id)
      .then((res) => {
        if (cancelled) return;
        if ("error" in res) {
          setDetailError(res.error);
        } else {
          setDetailOrder(res.order);
        }
      })
      .catch(() => {
        if (cancelled) return;
        setDetailError("No se pudo cargar el detalle del pedido");
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoadingDetail(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [open, order?.id, order?.status]);

  if (!order) return null;

  const displayOrder: Order =
    detailOrder && detailOrder.id === order.id
      ? {
          ...detailOrder,
          status: order.status,
          preparingAt: order.preparingAt ?? detailOrder.preparingAt,
          proofRequestedAt: order.proofRequestedAt,
          paidAt: order.paidAt,
          cancelReason: order.cancelReason ?? detailOrder.cancelReason,
          confirmedAt: order.confirmedAt ?? detailOrder.confirmedAt,
          deliveredAt: order.deliveredAt ?? detailOrder.deliveredAt,
          cancelledAt: order.cancelledAt ?? detailOrder.cancelledAt,
        }
      : order;

  const isConfirmedOrDelivered =
    displayOrder.status === "CONFIRMED" || displayOrder.status === "PREPARING" || displayOrder.status === "DELIVERED";

  const stockMovements = Array.isArray(displayOrder.stockMovements)
    ? displayOrder.stockMovements
    : [];

  const saleMovements = groupStockMovements(
    stockMovements.filter((m) => m.type === "SALE")
  );
  const allGroupedMovements = groupStockMovements(stockMovements);

  // Para pedidos PENDING aún no confirmados, estimar materia prima desde recetas si vienen en el detalle
  const estimatedIngredients: Array<{
    name: string;
    quantity: number;
    unit: string;
  }> = [];

  if (displayOrder.status === "PENDING") {
    const ingredientDeductions: Record<
      number,
      { name: string; quantity: number; unit: string }
    > = {};

    const accumulateRecipes = (recipes: unknown, qty: number) => {
      if (!Array.isArray(recipes)) return;
      for (const recipe of recipes as Array<{
        isActive?: boolean;
        ingredientId?: number;
        quantity?: number;
        ingredient?: { name?: string; unit?: string } | null;
      }>) {
        if (
          recipe?.isActive &&
          typeof recipe.ingredientId === "number" &&
          typeof recipe.quantity === "number" &&
          recipe.ingredient?.name
        ) {
          const ingId = recipe.ingredientId;
          if (!ingredientDeductions[ingId]) {
            ingredientDeductions[ingId] = {
              name: recipe.ingredient.name,
              quantity: 0,
              unit: recipe.ingredient.unit || "",
            };
          }
          ingredientDeductions[ingId].quantity += recipe.quantity * qty;
        }
      }
    };

    displayOrder.items.forEach((item) => {
      const qty = item.quantity;
      accumulateRecipes(item.product?.recipeItems, qty);
      accumulateRecipes(item.variant?.recipeItems, qty);
      if (Array.isArray(item.modifiers)) {
        item.modifiers.forEach((orderMod) => {
          accumulateRecipes(orderMod?.modifier?.recipeItems, qty);
        });
      }
    });

    estimatedIngredients.push(...Object.values(ingredientDeductions));
  }

  const itemsCost = displayOrder.items.reduce(
    (acc, item) => acc + (item.costAtSale || 0) * item.quantity,
    0
  );
  const movementsSaleCost = saleMovements.reduce(
    (acc, m) => acc + (m.hasCost ? m.totalCost : 0),
    0
  );
  const totalCost =
    isConfirmedOrDelivered &&
    saleMovements.some((m) => m.hasCost) &&
    movementsSaleCost > 0
      ? movementsSaleCost
      : itemsCost;
  // El domicilio no es venta del restaurante (normalmente es del domiciliario): fuera de la ganancia
  const deliveryFee = displayOrder.deliveryFee ?? 0;
  const salesTotal = displayOrder.total - deliveryFee;
  const profit = salesTotal - totalCost;

  const handlePrintTicket = () => {
    window.print();
  };

  const status = ORDER_STATUS_META[displayOrder.status];
  const payment = paymentBadge(displayOrder);
  const subtitle = [
    displayOrder.ticketNumber ? `Ref: #${displayOrder.id}` : null,
    formatTimeInTimezone(displayOrder.createdAt, businessTimezone),
  ]
    .filter(Boolean)
    .join(" · ");

  const marginPercent =
    salesTotal > 0 ? ((profit / salesTotal) * 100).toFixed(0) : "0";

  const footer = (
    <>
      <Button variant="ghost" onClick={onClose} className="max-md:hidden">
        Cerrar
      </Button>
      <div className="ml-auto flex flex-wrap justify-end gap-2.5">
        {displayOrder.status === "PENDING" && (
          <>
            <Button
              variant="secondary"
              onClick={() => onRequestCancel(displayOrder)}
              disabled={isLoading}
            >
              Rechazar
            </Button>
            <Button
              icon={<Check className="size-4" />}
              onClick={async () => {
                const ok = await handleConfirm(displayOrder.id);
                if (ok) onClose();
              }}
              loading={isLoading}
            >
              {isLoading ? "Aplicando..." : "Tomar pedido"}
            </Button>
          </>
        )}

        {(displayOrder.status === "CONFIRMED" || displayOrder.status === "PREPARING") && (
          <>
            <Button
              variant="secondary"
              onClick={() => onRequestCancel(displayOrder)}
              disabled={isLoading}
            >
              Cancelar
            </Button>
            <Button
              icon={displayOrder.status === "CONFIRMED" ? <ChefHat className="size-4" /> : <CheckSquare className="size-4" />}
              onClick={async () => {
                const ok = await handleUpdateStatus(
                  displayOrder.id,
                  displayOrder.status === "CONFIRMED" ? "PREPARING" : "DELIVERED"
                );
                if (ok) onClose();
              }}
              loading={isLoading}
            >
              {isLoading ? "Aplicando..." : displayOrder.status === "CONFIRMED" ? "Pasar a cocina" : "Entregar"}
            </Button>
          </>
        )}
      </div>
    </>
  );

  return (
    <>
      <SideDrawer
        open={open}
        onClose={onClose}
        width={520}
        title={
          <span className="flex items-center gap-2">
            <span className="truncate">{getOrderTicketLabel(displayOrder)}</span>
            <Badge tone={status.tone}>{status.label}</Badge>
            {isLoadingDetail && (
              <Loader2
                className="size-4 shrink-0 animate-spin text-ink-disabled"
                aria-label="Cargando detalle"
              />
            )}
          </span>
        }
        subtitle={subtitle}
        headerActions={
          <Button
            variant="secondary"
            size="sm"
            icon={<Printer className="size-4" />}
            onClick={handlePrintTicket}
            aria-label="Imprimir comanda"
          >
            <span className="hidden sm:inline">Imprimir comanda</span>
          </Button>
        }
        footer={footer}
      >
        <div className="flex flex-col gap-4">
          {/* Error de stock insuficiente (C4) */}
          {stockError && stockError.missing.length > 0 && (
            <div className="flex flex-col gap-2 rounded-md bg-danger-soft p-4 text-danger">
              <div className="flex items-center gap-2 text-sm font-bold">
                <AlertTriangle className="size-4 shrink-0" />
                <span>{stockError.error}</span>
              </div>
              <ul className="list-disc space-y-1 pl-5 text-xs">
                {stockError.missing.map((m, idx) => (
                  <li key={`${m.ingredient}-${idx}`}>
                    <span className="font-semibold">{m.ingredient}:</span> requiere{" "}
                    {m.required}, disponible {m.available}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Motivo de cancelación (R5) */}
          {displayOrder.cancelReason && (
            <div className="flex flex-col gap-1 rounded-md bg-danger-soft p-4 text-danger">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide">
                <XCircle className="size-4 shrink-0" />
                <span>Motivo de cancelación</span>
              </div>
              <p className="whitespace-pre-line text-sm">{displayOrder.cancelReason}</p>
            </div>
          )}

          {/* Pago por transferencia: pedir comprobante o marcar como pagado */}
          {(awaitsPayment(displayOrder) || displayOrder.paidAt) && (
            <Card>
              <div className="flex flex-col gap-3">
                <div className="flex min-h-9 items-center justify-between gap-2">
                  {payment && <Badge tone={payment.tone}>{payment.label}</Badge>}
                  {displayOrder.paidAt && displayOrder.status !== "CANCELLED" && (
                    <Button variant="ghost" size="sm" disabled={isLoading} onClick={() => onPayment("unpaid")}>
                      Deshacer
                    </Button>
                  )}
                </div>
                {awaitsPayment(displayOrder) && (
                  <ProofActions
                    url={proofUrl}
                    requested={Boolean(displayOrder.proofRequestedAt)}
                    disabled={isLoading}
                    onRequested={() => onPayment("requested")}
                    onPaid={() => onPayment("paid")}
                  />
                )}
              </div>
            </Card>
          )}

          {/* Datos del cliente */}
          <Card title="Datos del cliente">
            <div className="divide-y divide-line">
              <InfoRow label="Nombre">{displayOrder.customerName || "Cliente"}</InfoRow>
              {displayOrder.customerPhone && (
                <InfoRow label="Teléfono">{displayOrder.customerPhone}</InfoRow>
              )}
              {displayOrder.customerEmail && (
                <InfoRow label="Correo">{displayOrder.customerEmail}</InfoRow>
              )}
              {displayOrder.address && (
                <InfoRow label="Dirección">{displayOrder.address}</InfoRow>
              )}
            </div>
            {displayOrder.notes && (
              <div className="mt-3 flex items-start gap-2 rounded-sm bg-surface-muted p-3 text-sm text-ink">
                <StickyNote className="mt-0.5 size-4 shrink-0 text-ink-secondary" />
                <div className="min-w-0">
                  <p className="text-xs font-bold text-ink-secondary">Notas del pedido</p>
                  <p className="whitespace-pre-line">{displayOrder.notes}</p>
                </div>
              </div>
            )}
          </Card>

          {/* Información del pedido */}
          <Card title="Información del pedido">
            <div className="grid grid-cols-2 gap-x-4 gap-y-3">
              {displayOrder.branch?.name && (
                <InfoCell label="Sucursal">{displayOrder.branch.name}</InfoCell>
              )}
              <InfoCell label="Fecha">
                {formatDateInTimezone(displayOrder.createdAt, businessTimezone)}
              </InfoCell>
              <InfoCell label="Hora">
                {formatTimeInTimezone(displayOrder.createdAt, businessTimezone)}
              </InfoCell>
              <InfoCell label="Método de pago">
                {displayOrder.paymentMethod || "No especificado"}
              </InfoCell>
              <InfoCell label="Estado">{status.label}</InfoCell>
              {displayOrder.confirmedAt && (
                <InfoCell label="Tomado">
                  {formatDateTimeInTimezone(displayOrder.confirmedAt, businessTimezone)}
                </InfoCell>
              )}
              {displayOrder.preparingAt && (
                <InfoCell label="En cocina">
                  {formatDateTimeInTimezone(displayOrder.preparingAt, businessTimezone)}
                </InfoCell>
              )}
              {displayOrder.deliveredAt && (
                <InfoCell label="Entregado">
                  {formatDateTimeInTimezone(displayOrder.deliveredAt, businessTimezone)}
                </InfoCell>
              )}
              {displayOrder.cancelledAt && (
                <InfoCell label="Cancelado">
                  {formatDateTimeInTimezone(displayOrder.cancelledAt, businessTimezone)}
                </InfoCell>
              )}
            </div>
          </Card>

          {/* Productos */}
          <Card title={`Productos (${displayOrder.items.length})`}>
            <ul className="flex flex-col divide-y divide-line">
              {displayOrder.items.map((item, idx) => {
                const productName = getOrderItemProductName(item);
                const variantName = getOrderItemVariantName(item);
                const modifiers = getOrderItemModifiers(item);

                return (
                  <li
                    key={item.id ?? `${item.productId ?? "deleted"}-${idx}`}
                    className="flex items-start justify-between gap-3 py-3 text-sm first:pt-0 last:pb-0"
                  >
                    <div className="flex min-w-0 gap-2">
                      <span className="w-7 shrink-0 font-extrabold text-brand-primary">
                        {item.quantity}×
                      </span>
                      <div className="min-w-0">
                        <p className="font-bold text-ink">{productName}</p>
                        {variantName && (
                          <p className="text-xs text-ink-secondary">{variantName}</p>
                        )}
                        {modifiers.map((mod, i) => (
                          <p key={`${mod.name}-${i}`} className="text-xs text-ink-secondary">
                            + {mod.name}
                            {typeof mod.price === "number" && mod.price > 0
                              ? ` (${money(mod.price)})`
                              : ""}
                          </p>
                        ))}
                        {item.notes && (
                          <p className="mt-1 text-xs font-semibold text-warning">
                            Nota: {item.notes}
                          </p>
                        )}
                      </div>
                    </div>
                    <span className="whitespace-nowrap font-bold text-ink">
                      {money(item.subtotal)}
                    </span>
                  </li>
                );
              })}
            </ul>

            {deliveryFee > 0 ? (
              <div className="mt-4 flex items-center justify-between border-t border-dashed border-line-strong pt-4 text-sm">
                <span className="font-bold text-ink-secondary">
                  Domicilio
                  {displayOrder.deliveryDistanceKm != null ? (
                    <span className="font-normal"> · {displayOrder.deliveryDistanceKm.toLocaleString("es-CO")} km aprox.</span>
                  ) : null}
                </span>
                <span className="font-bold text-ink">{money(deliveryFee)}</span>
              </div>
            ) : null}
            <div className={`${deliveryFee > 0 ? "mt-2 pt-2" : "mt-4 border-t border-dashed border-line-strong pt-4"} flex items-center justify-between`}>
              <span className="text-sm font-bold text-ink-secondary">Total</span>
              <span className="text-2xl font-extrabold text-ink">{money(displayOrder.total)}</span>
            </div>
          </Card>

          {/* Rentabilidad (costos/margen ocultos tras toggle cerrado por defecto) */}
          <Card
            title="Rentabilidad"
            actions={
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowProfitability((prev) => !prev)}
                aria-expanded={showProfitability}
                iconRight={
                  showProfitability ? (
                    <ChevronUp className="size-4" />
                  ) : (
                    <ChevronDown className="size-4" />
                  )
                }
              >
                {showProfitability ? "Ocultar" : "Ver"}
              </Button>
            }
          >
            {showProfitability && (
              <div className="flex flex-col gap-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-md bg-surface-muted p-3">
                    <p className="text-xs text-ink-secondary">Costo de insumos (COGS)</p>
                    <p className="text-base font-extrabold text-ink">{money(totalCost)}</p>
                  </div>
                  <div className="rounded-md bg-surface-muted p-3">
                    <p className="text-xs text-ink-secondary">Margen estimado</p>
                    <p
                      className={`text-base font-extrabold ${
                        profit >= 0 ? "text-success" : "text-danger"
                      }`}
                    >
                      {money(profit)} ({marginPercent}%)
                    </p>
                  </div>
                </div>

                <div>
                  <h4 className="mb-2 text-[11px] font-bold uppercase tracking-wider text-ink-secondary">
                    {isConfirmedOrDelivered
                      ? "Insumos descontados"
                      : displayOrder.status === "CANCELLED"
                        ? "Movimientos de inventario"
                        : "Materia prima (estimado)"}
                  </h4>

                  {isLoadingDetail ? (
                    <div className="flex items-center gap-2 py-2 text-xs text-ink-secondary">
                      <Loader2 className="size-3.5 animate-spin" />
                      <span>Cargando insumos del pedido...</span>
                    </div>
                  ) : detailError && isConfirmedOrDelivered && saleMovements.length === 0 ? (
                    <p className="text-xs text-danger">{detailError}</p>
                  ) : isConfirmedOrDelivered ? (
                    saleMovements.length === 0 ? (
                      <p className="text-xs italic text-ink-secondary">
                        No se registraron movimientos de insumos descontados para este pedido.
                      </p>
                    ) : (
                      <ul className="flex max-h-48 flex-col gap-1.5 overflow-y-auto pr-1">
                        {saleMovements.map((mov, idx) => (
                          <IngredientRow
                            key={`${mov.ingredientName}-${idx}`}
                            name={mov.ingredientName}
                            badge={getMovementTypeMeta(mov.type)}
                            quantity={`${formatQty(mov.quantity)}${mov.unit ? ` ${mov.unit.toLowerCase()}` : ""}`}
                            cost={mov.hasCost && mov.totalCost > 0 ? money(mov.totalCost) : undefined}
                          />
                        ))}
                      </ul>
                    )
                  ) : displayOrder.status === "CANCELLED" ? (
                    allGroupedMovements.length === 0 ? (
                      <p className="text-xs italic text-ink-secondary">
                        No hay movimientos de inventario registrados para este pedido.
                      </p>
                    ) : (
                      <ul className="flex max-h-48 flex-col gap-1.5 overflow-y-auto pr-1">
                        {allGroupedMovements.map((mov, idx) => (
                          <IngredientRow
                            key={`${mov.type}-${mov.ingredientName}-${idx}`}
                            name={mov.ingredientName}
                            badge={getMovementTypeMeta(mov.type)}
                            quantity={`${formatQty(mov.quantity)}${mov.unit ? ` ${mov.unit.toLowerCase()}` : ""}`}
                          />
                        ))}
                      </ul>
                    )
                  ) : estimatedIngredients.length === 0 ? (
                    <p className="text-xs italic text-ink-secondary">
                      No hay recetas asociadas a este pedido.
                    </p>
                  ) : (
                    <ul className="flex max-h-48 flex-col gap-1.5 overflow-y-auto pr-1">
                      {estimatedIngredients.map((ing, idx) => (
                        <IngredientRow
                          key={`${ing.name}-${idx}`}
                          name={ing.name}
                          quantity={`${ing.quantity.toFixed(1)} ${ing.unit.toLowerCase()}`}
                        />
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            )}
          </Card>

          <Button
            variant="ghost"
            size="sm"
            icon={<Trash2 className="size-4" />}
            onClick={() => onRequestDelete(displayOrder)}
            disabled={isLoading}
            className="self-center text-danger"
          >
            Eliminar pedido de prueba
          </Button>
        </div>
      </SideDrawer>

      {/* Vista imprimible de comanda (80mm), solo visible en @media print */}
      {open && (
        <OrderTicketPrint
          order={displayOrder}
          businessName={business?.name}
          timezone={businessTimezone}
        />
      )}
    </>
  );
}

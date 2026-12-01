"use client";

import { useEffect, useState } from "react";
import { Drawer, IconButton, Divider, Button } from "@mui/material";
import {
  X,
  CheckCircle,
  CheckSquare,
  XCircle,
  ChevronDown,
  ChevronUp,
  TrendingUp,
  AlertTriangle,
  Printer,
  Store,
  Loader2,
} from "lucide-react";
import { Order, OrderStockMovement } from "@/src/schemas";
import {
  getOrderDetail,
  MissingStockItem,
} from "@/actions/orders/order-actions";
import { useBusinessStore } from "@/store/useBusinessStore";
import OrderTicketPrint from "./OrderTicketPrint";
import {
  formatDateInTimezone,
  formatDateTimeInTimezone,
  formatTimeInTimezone,
  getOrderItemModifiers,
  getOrderItemProductName,
  getOrderItemVariantName,
  getSafeTimezone,
} from "./order-utils";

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

function getMovementTypeLabel(type: string): string {
  switch (type) {
    case "SALE":
      return "Descontado";
    case "INVENTORY_IN":
    case "ADJUSTMENT":
      return "Devuelto";
    case "WASTE":
      return "Merma";
    default:
      return type;
  }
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
          cancelReason: order.cancelReason ?? detailOrder.cancelReason,
          confirmedAt: order.confirmedAt ?? detailOrder.confirmedAt,
          deliveredAt: order.deliveredAt ?? detailOrder.deliveredAt,
          cancelledAt: order.cancelledAt ?? detailOrder.cancelledAt,
        }
      : order;

  const isConfirmedOrDelivered =
    displayOrder.status === "CONFIRMED" || displayOrder.status === "DELIVERED";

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
  const profit = displayOrder.total - totalCost;

  const handlePrintTicket = () => {
    window.print();
  };

  return (
    <>
      <Drawer
        open={open}
        onClose={onClose}
        anchor="right"
        PaperProps={{
          sx: { overflow: "hidden" },
        }}
      >
        <div className="flex md:w-xl w-screen flex-col h-full bg-slate-50">
          {/* Header */}
          <div className="flex justify-between items-center px-4 py-4 shadow-sm bg-white z-10 gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <p className="font-bold text-lg text-gray-800 flex items-baseline gap-2 truncate">
                <span>
                  {displayOrder.ticketNumber
                    ? `Ticket #${String(displayOrder.ticketNumber).padStart(2, "0")}`
                    : `Pedido #${displayOrder.id}`}
                </span>
                {displayOrder.ticketNumber && (
                  <span className="text-xs font-semibold text-gray-400">
                    (Ref: #{displayOrder.id})
                  </span>
                )}
              </p>
              {isLoadingDetail && (
                <Loader2
                  size={15}
                  className="animate-spin text-gray-400 shrink-0"
                  aria-label="Cargando detalle"
                />
              )}
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <Button
                variant="outlined"
                size="small"
                startIcon={<Printer size={15} />}
                onClick={handlePrintTicket}
                sx={{
                  borderRadius: 2,
                  textTransform: "none",
                  fontWeight: "bold",
                  color: "#374151",
                  borderColor: "#d1d5db",
                  "&:hover": {
                    borderColor: "#9ca3af",
                    bgcolor: "#f9fafb",
                  },
                }}
              >
                Imprimir comanda
              </Button>
              <IconButton component="span" onClick={onClose} edge="end">
                <X strokeWidth={1.5} className="text-black size-6" />
              </IconButton>
            </div>
          </div>

          {/* Contenido (Scrollable) */}
          <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
            {/* Error de stock insuficiente (C4) */}
            {stockError && stockError.missing.length > 0 && (
              <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 space-y-2">
                <div className="flex items-center gap-2 text-rose-700 font-bold text-sm">
                  <AlertTriangle size={16} className="shrink-0" />
                  <span>{stockError.error}</span>
                </div>
                <ul className="text-xs text-rose-800 space-y-1 pl-5 list-disc">
                  {stockError.missing.map((m, idx) => (
                    <li key={`${m.ingredient}-${idx}`}>
                      <span className="font-semibold">{m.ingredient}:</span>{" "}
                      requiere {m.required}, disponible {m.available}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Motivo de cancelación (R5) */}
            {displayOrder.cancelReason && (
              <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 space-y-1">
                <div className="flex items-center gap-2 text-rose-700 font-bold text-xs uppercase tracking-wide">
                  <XCircle size={15} className="shrink-0" />
                  <span>Motivo de cancelación</span>
                </div>
                <p className="text-sm text-rose-900 whitespace-pre-line">
                  {displayOrder.cancelReason}
                </p>
              </div>
            )}

            {/* Información del Cliente */}
            <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
              <h3 className="font-bold text-gray-800 mb-3 border-b pb-2">
                Datos del Cliente
              </h3>
              <div className="space-y-2 text-sm text-gray-700">
                <p>
                  <span className="font-semibold">Nombre:</span>{" "}
                  {displayOrder.customerName || "Cliente"}
                </p>
                {displayOrder.customerPhone && (
                  <p>
                    <span className="font-semibold">Teléfono:</span>{" "}
                    {displayOrder.customerPhone}
                  </p>
                )}
                {displayOrder.address && (
                  <p>
                    <span className="font-semibold">Dirección:</span>{" "}
                    {displayOrder.address}
                  </p>
                )}
                {displayOrder.notes && (
                  <div className="mt-3 bg-yellow-50 p-3 rounded-lg border border-yellow-200">
                    <p className="font-bold text-yellow-800 text-xs uppercase mb-1">
                      Notas del pedido
                    </p>
                    <p className="text-yellow-900 whitespace-pre-line">
                      {displayOrder.notes}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Información Adicional */}
            <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
              <h3 className="font-bold text-gray-800 mb-3 border-b pb-2">
                Información de Pedido
              </h3>
              <div className="space-y-2 text-sm text-gray-700">
                {displayOrder.branch?.name && (
                  <p className="flex items-center gap-1.5">
                    <Store size={14} className="text-gray-400 shrink-0" />
                    <span className="font-semibold">Sucursal:</span>{" "}
                    <span>{displayOrder.branch.name}</span>
                  </p>
                )}
                <p>
                  <span className="font-semibold">Fecha:</span>{" "}
                  {formatDateInTimezone(displayOrder.createdAt, businessTimezone)}
                </p>
                <p>
                  <span className="font-semibold">Hora:</span>{" "}
                  {formatTimeInTimezone(displayOrder.createdAt, businessTimezone)}
                </p>
                {displayOrder.confirmedAt && (
                  <p>
                    <span className="font-semibold">Confirmado:</span>{" "}
                    {formatDateTimeInTimezone(
                      displayOrder.confirmedAt,
                      businessTimezone
                    )}
                  </p>
                )}
                {displayOrder.deliveredAt && (
                  <p>
                    <span className="font-semibold">Entregado:</span>{" "}
                    {formatDateTimeInTimezone(
                      displayOrder.deliveredAt,
                      businessTimezone
                    )}
                  </p>
                )}
                {displayOrder.cancelledAt && (
                  <p>
                    <span className="font-semibold">Cancelado:</span>{" "}
                    {formatDateTimeInTimezone(
                      displayOrder.cancelledAt,
                      businessTimezone
                    )}
                  </p>
                )}
                <p>
                  <span className="font-semibold">Método de pago:</span>{" "}
                  {displayOrder.paymentMethod || "No especificado"}
                </p>
                <p>
                  <span className="font-semibold">Estado:</span>{" "}
                  {displayOrder.status === "PENDING"
                    ? "Pendiente"
                    : displayOrder.status === "CONFIRMED"
                      ? "Confirmado"
                      : displayOrder.status === "DELIVERED"
                        ? "Entregado"
                        : "Cancelado"}
                </p>
              </div>
            </div>

            {/* Detalle de Productos */}
            <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
              <h3 className="font-bold text-gray-800 mb-4 border-b pb-2">
                Productos ({displayOrder.items.length})
              </h3>

              <div className="space-y-4">
                {displayOrder.items.map((item, idx) => {
                  const productName = getOrderItemProductName(item);
                  const variantName = getOrderItemVariantName(item);
                  const modifiers = getOrderItemModifiers(item);

                  return (
                    <div
                      key={item.id ?? `${item.productId ?? "deleted"}-${idx}`}
                      className="flex justify-between items-start text-sm border-b border-gray-100 pb-3 last:border-0 last:pb-0 gap-3"
                    >
                      <div className="flex gap-3 min-w-0">
                        <span className="font-black text-brand-primary bg-brand-primary/10 px-2 py-0.5 rounded-md h-fit shrink-0">
                          {item.quantity}x
                        </span>
                        <div className="min-w-0">
                          <p className="font-bold text-gray-800">{productName}</p>

                          {(variantName || modifiers.length > 0) && (
                            <div className="text-xs text-gray-500 mt-1.5 space-y-1">
                              {variantName && (
                                <p className="font-medium text-gray-600">
                                  • {variantName}
                                </p>
                              )}
                              {modifiers.map((mod, i) => (
                                <p key={`${mod.name}-${i}`}>
                                  + {mod.name}
                                  {typeof mod.price === "number" && mod.price > 0
                                    ? ` ($${mod.price.toLocaleString()})`
                                    : ""}
                                </p>
                              ))}
                            </div>
                          )}

                          {item.notes && (
                            <p className="mt-1.5 inline-block text-xs font-semibold text-amber-900 bg-amber-100/90 border border-amber-200 px-2 py-0.5 rounded-md">
                              Nota: {item.notes}
                            </p>
                          )}
                        </div>
                      </div>
                      <span className="font-bold text-gray-700 whitespace-nowrap">
                        ${item.subtotal.toLocaleString()}
                      </span>
                    </div>
                  );
                })}
              </div>

              <Divider className="my-4 border-dashed" />

              <div className="flex justify-between items-center text-lg">
                <span className="font-bold text-gray-500 uppercase text-sm">
                  Total
                </span>
                <span className="font-black text-brand-primary text-2xl">
                  ${displayOrder.total.toLocaleString()}
                </span>
              </div>
            </div>

            {/* Insumos y Rentabilidad (costos/margen ocultos tras toggle cerrado por defecto) */}
            <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 space-y-4">
              <button
                type="button"
                onClick={() => setShowProfitability((prev) => !prev)}
                aria-expanded={showProfitability}
                className="w-full flex items-center justify-between text-left font-bold text-sm text-gray-700 hover:text-brand-primary transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <TrendingUp size={16} className="text-gray-400" />
                  Ver rentabilidad
                </span>
                {showProfitability ? (
                  <ChevronUp size={18} className="text-gray-400" />
                ) : (
                  <ChevronDown size={18} className="text-gray-400" />
                )}
              </button>

              {showProfitability && (
                <div className="pt-3 border-t border-gray-100 space-y-4">
                  {/* Indicadores Financieros */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-slate-50/70 p-3 rounded-xl border border-slate-100">
                      <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">
                        Costo Insumos (COGS)
                      </p>
                      <p className="font-black text-gray-700 text-sm mt-0.5">
                        ${totalCost.toLocaleString()}
                      </p>
                    </div>
                    <div className="bg-slate-50/70 p-3 rounded-xl border border-slate-100">
                      <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">
                        Margen Estimado
                      </p>
                      <p
                        className={`font-black text-xs mt-0.5 ${
                          profit >= 0 ? "text-green-600" : "text-red-600"
                        }`}
                      >
                        ${profit.toLocaleString()} (
                        {displayOrder.total > 0
                          ? ((profit / displayOrder.total) * 100).toFixed(0)
                          : 0}
                        %)
                      </p>
                    </div>
                  </div>

                  {/* Insumos Descontados (stockMovements reales para confirmados) */}
                  <div>
                    <h4 className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-2">
                      {isConfirmedOrDelivered
                        ? "Insumos descontados:"
                        : displayOrder.status === "CANCELLED"
                          ? "Movimientos de inventario:"
                          : "Detalle de Materia Prima (estimado):"}
                    </h4>

                    {isLoadingDetail ? (
                      <div className="flex items-center gap-2 text-xs text-gray-400 py-2">
                        <Loader2 size={14} className="animate-spin" />
                        <span>Cargando insumos del pedido...</span>
                      </div>
                    ) : detailError && isConfirmedOrDelivered && saleMovements.length === 0 ? (
                      <p className="text-xs text-rose-500">{detailError}</p>
                    ) : isConfirmedOrDelivered ? (
                      saleMovements.length === 0 ? (
                        <p className="text-xs text-gray-400 italic">
                          No se registraron movimientos de insumos descontados para este pedido.
                        </p>
                      ) : (
                        <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                          {saleMovements.map((mov, idx) => (
                            <div
                              key={`${mov.ingredientName}-${idx}`}
                              className="flex justify-between items-center text-xs bg-slate-50/40 p-2 rounded-lg border border-slate-100 hover:bg-slate-50 transition-all gap-2"
                            >
                              <span className="font-semibold text-gray-600 truncate">
                                {mov.ingredientName}
                              </span>
                              <div className="flex items-center gap-2 shrink-0">
                                <span className="font-black text-brand-primary">
                                  {Number.isInteger(mov.quantity)
                                    ? mov.quantity
                                    : mov.quantity.toFixed(1)}
                                  {mov.unit ? ` ${mov.unit.toLowerCase()}` : ""}
                                </span>
                                {mov.hasCost && mov.totalCost > 0 && (
                                  <span className="text-[11px] text-gray-400 font-medium">
                                    (${mov.totalCost.toLocaleString()})
                                  </span>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      )
                    ) : displayOrder.status === "CANCELLED" ? (
                      allGroupedMovements.length === 0 ? (
                        <p className="text-xs text-gray-400 italic">
                          No hay movimientos de inventario registrados para este pedido.
                        </p>
                      ) : (
                        <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                          {allGroupedMovements.map((mov, idx) => (
                            <div
                              key={`${mov.type}-${mov.ingredientName}-${idx}`}
                              className="flex justify-between items-center text-xs bg-slate-50/40 p-2 rounded-lg border border-slate-100 gap-2"
                            >
                              <div className="flex items-center gap-1.5 min-w-0">
                                <span className="font-semibold text-gray-600 truncate">
                                  {mov.ingredientName}
                                </span>
                                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-gray-100 text-gray-500">
                                  {getMovementTypeLabel(mov.type)}
                                </span>
                              </div>
                              <span className="font-black text-brand-primary shrink-0">
                                {Number.isInteger(mov.quantity)
                                  ? mov.quantity
                                  : mov.quantity.toFixed(1)}
                                {mov.unit ? ` ${mov.unit.toLowerCase()}` : ""}
                              </span>
                            </div>
                          ))}
                        </div>
                      )
                    ) : estimatedIngredients.length === 0 ? (
                      <p className="text-xs text-gray-400 italic">
                        No hay recetas asociadas a este pedido.
                      </p>
                    ) : (
                      <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                        {estimatedIngredients.map((ing, idx) => (
                          <div
                            key={`${ing.name}-${idx}`}
                            className="flex justify-between items-center text-xs bg-slate-50/40 p-2 rounded-lg border border-slate-100 hover:bg-slate-50 transition-all"
                          >
                            <span className="font-semibold text-gray-600">
                              {ing.name}
                            </span>
                            <span className="font-black text-brand-primary">
                              {ing.quantity.toFixed(1)} {ing.unit.toLowerCase()}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Footer con Acciones */}
          <div className="p-4 bg-white border-t border-gray-200 shadow-sm flex flex-wrap justify-end gap-2.5 z-10">
            <Button
              variant="text"
              onClick={onClose}
              color="inherit"
              sx={{ fontWeight: "bold", textTransform: "none" }}
            >
              Cerrar
            </Button>

            {displayOrder.status === "PENDING" && (
              <>
                <Button
                  variant="outlined"
                  color="error"
                  startIcon={<XCircle size={18} />}
                  onClick={() => onRequestCancel(displayOrder)}
                  disabled={isLoading}
                  sx={{
                    borderRadius: 2,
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
                  onClick={async () => {
                    const ok = await handleConfirm(displayOrder.id);
                    if (ok) onClose();
                  }}
                  disabled={isLoading}
                  sx={{
                    bgcolor: "brand.primary",
                    borderRadius: 2,
                    px: 3,
                    textTransform: "none",
                    fontWeight: "bold",
                    "&:hover": { bgcolor: "brand.hover" },
                  }}
                >
                  {isLoading ? "Aplicando..." : "Confirmar"}
                </Button>
              </>
            )}

            {displayOrder.status === "CONFIRMED" && (
              <>
                <Button
                  variant="outlined"
                  color="error"
                  startIcon={<XCircle size={18} />}
                  onClick={() => onRequestCancel(displayOrder)}
                  disabled={isLoading}
                  sx={{
                    borderRadius: 2,
                    px: 2.5,
                    textTransform: "none",
                    fontWeight: "bold",
                  }}
                >
                  Cancelar
                </Button>
                <Button
                  variant="contained"
                  color="success"
                  startIcon={<CheckSquare size={18} />}
                  onClick={async () => {
                    const ok = await handleUpdateStatus(
                      displayOrder.id,
                      "DELIVERED"
                    );
                    if (ok) onClose();
                  }}
                  disabled={isLoading}
                  sx={{
                    borderRadius: 2,
                    px: 3,
                    boxShadow: "none",
                    textTransform: "none",
                    fontWeight: "bold",
                  }}
                >
                  {isLoading ? "Aplicando..." : "Entregar"}
                </Button>
              </>
            )}
          </div>
        </div>
      </Drawer>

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

"use client";

import React, { useState } from "react";
import { Dialog } from "@mui/material";
import {
  X,
  Search,
  DollarSign,
  Briefcase,
  Coins,
  Layers,
  AlertTriangle,
  Percent,
  TrendingUp,
  TrendingDown,
  Info,
  Calendar,
} from "lucide-react";
import { Badge, Button, TextField, cn, type BadgeTone } from "@/components/ui/fluvi";
import { formatCurrency } from "@/src/utils";

export interface OrderSummaryItem {
  id: number;
  ticketNumber: number;
  total: number;
  customerName: string;
  createdAt: string;
  confirmedAt?: string | null;
}

export interface WasteSummaryItem {
  id: number;
  quantity: number;
  reason: string | null;
  lossAmount: number;
  createdAt: string;
  ingredientName: string;
  ingredientUnit: string;
}

interface ProductProfitItem {
  id: number | string | null;
  name?: string | null;
  productName?: string | null;
  product?: {
    name?: string | null;
    image?: string | null;
  } | null;
  image?: string | null;
  quantity: number;
  revenue: number;
  cost: number;
  profit: number;
}

const DEFAULT_TIMEZONE = "America/Bogota";

function resolveSafeTimezone(tz?: string | null): string {
  if (!tz || typeof tz !== "string") return DEFAULT_TIMEZONE;
  try {
    new Intl.DateTimeFormat("es-ES", { timeZone: tz });
    return tz;
  } catch {
    return DEFAULT_TIMEZONE;
  }
}

function getProductDisplayName(item: ProductProfitItem): string {
  return (
    item.product?.name?.trim() ||
    item.name?.trim() ||
    item.productName?.trim() ||
    "Producto eliminado"
  );
}

interface ExpenseItem {
  id: number;
  description: string;
  amount: number;
  category: "RENT" | "UTILITIES" | "SALARIES" | "MARKETING" | "MAINTENANCE" | "OTHER";
  createdAt: string;
}

interface SummaryData {
  revenue: number;
  cogs: number;
  grossProfit: number;
  expenses: number;
  waste: number;
  netProfit: number;
}

interface KpiExplanationModalProps {
  open: boolean;
  onClose: () => void;
  kpiType: "revenue" | "cogs" | "profit" | "opex" | "waste" | "margin" | null;
  summary: SummaryData | null;
  orders: OrderSummaryItem[];
  expenses: ExpenseItem[];
  wastes: WasteSummaryItem[];
  topProducts: ProductProfitItem[];
  country: string;
  timezone?: string;
}

const expenseCategories: Record<string, { label: string }> = {
  RENT: { label: "Alquiler" },
  UTILITIES: { label: "Servicios públicos" },
  SALARIES: { label: "Nómina / personal" },
  MARKETING: { label: "Publicidad / marketing" },
  MAINTENANCE: { label: "Mantenimiento" },
  OTHER: { label: "Otros gastos" }
};

export default function KpiExplanationModal({
  open,
  onClose,
  kpiType,
  summary,
  orders,
  expenses,
  wastes,
  topProducts,
  country,
  timezone,
}: KpiExplanationModalProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const safeTimezone = resolveSafeTimezone(timezone);

  // Reset del buscador al cambiar de modal
  React.useEffect(() => {
    setSearchTerm("");
  }, [kpiType]);

  if (!kpiType || !summary) return null;

  const format = (val: number) => formatCurrency(val, country);
  const formatDateTime = (rawDate?: string | null) => {
    if (!rawDate) return "-";
    const parsed = new Date(rawDate);
    if (Number.isNaN(parsed.getTime())) return "-";
    return new Intl.DateTimeFormat("es-ES", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
      timeZone: safeTimezone,
    }).format(parsed);
  };

  // Filtrado según buscador
  const getFilteredData = () => {
    const term = searchTerm.toLowerCase();
    switch (kpiType) {
      case "revenue":
        return orders.filter(
          (o) =>
            (o.customerName || "").toLowerCase().includes(term) ||
            o.ticketNumber.toString().includes(term)
        );
      case "cogs":
        return topProducts.filter((p) =>
          getProductDisplayName(p).toLowerCase().includes(term)
        );
      case "opex":
        return expenses.filter(
          (e) =>
            e.description.toLowerCase().includes(term) ||
            (expenseCategories[e.category]?.label || e.category)
              .toLowerCase()
              .includes(term)
        );
      case "waste":
        return wastes.filter(
          (w) =>
            w.ingredientName.toLowerCase().includes(term) ||
            (w.reason || "").toLowerCase().includes(term)
        );
      default:
        return [];
    }
  };

  const filteredData = getFilteredData();


  // Configuración específica según el KPI
  const getKpiConfig = () => {
    switch (kpiType) {
      case "revenue":
        return {
          title: "Desglose de ingresos brutos",
          icon: <DollarSign className="size-5" />,
          iconBox: "bg-info-soft text-info",
          description:
            "Los ingresos brutos son la suma total de las ventas (pedidos confirmados o entregados) en el período seleccionado, sin descontar costos, impuestos ni gastos.",
          formula: "Total ingresos = Suma(total de pedidos confirmados / entregados)",
          totalLabel: "Total ingresos brutos",
          totalValue: format(summary.revenue),
          searchPlaceholder: "Buscar por ticket o cliente...",
        };
      case "cogs":
        return {
          title: "Costo de insumos (COGS)",
          icon: <Briefcase className="size-5" />,
          iconBox: "bg-warning-soft text-warning",
          description:
            "El costo de insumos (Cost of Goods Sold) es el valor de la materia prima que se consumió al preparar los platos vendidos. Se calcula sumando el costo de las recetas asociadas en el momento de la venta.",
          formula: "COGS = Suma(cantidad vendida × costo de receta de cada plato)",
          totalLabel: "Total costo de insumos",
          totalValue: format(summary.cogs),
          searchPlaceholder: "Buscar por nombre del plato...",
        };
      case "profit":
        return {
          title: "Detalle de utilidad neta",
          icon: <Coins className="size-5" />,
          iconBox: "bg-brand-soft text-brand-primary",
          description:
            "La utilidad neta es la ganancia real del negocio en el período: a los ingresos brutos se les restan los costos de recetas, los gastos operativos y las pérdidas por mermas.",
          formula: "Utilidad neta = Ingresos brutos − Costo de insumos − Gastos operativos − Mermas",
          totalLabel: "Utilidad neta real",
          totalValue: format(summary.netProfit),
          searchPlaceholder: "",
        };
      case "opex":
        return {
          title: "Gastos operativos (OpEx)",
          icon: <Layers className="size-5" />,
          iconBox: "bg-surface-muted text-ink",
          description:
            "Los gastos operativos son los egresos necesarios para el funcionamiento diario del negocio (servicios públicos, nómina, alquiler, etc.) registrados en el período.",
          formula: "Gastos operativos = Suma de gastos operativos registrados",
          totalLabel: "Total gastos operativos",
          totalValue: format(summary.expenses),
          searchPlaceholder: "Buscar por descripción o categoría...",
        };
      case "waste":
        return {
          title: "Detalle de pérdidas por mermas",
          icon: <AlertTriangle className="size-5" />,
          iconBox: "bg-danger-soft text-danger",
          description:
            "Las mermas son la pérdida económica por ingredientes que se desecharon o dañaron en el inventario. Se valoran según el costo de compra del insumo.",
          formula: "Pérdida por mermas = Suma(cantidad mermada × costo del insumo)",
          totalLabel: "Total pérdida por mermas",
          totalValue: format(summary.waste),
          searchPlaceholder: "Buscar por insumo o motivo...",
        };
      case "margin":
        return {
          title: "Análisis del margen de ganancia neta",
          icon: <Percent className="size-5" />,
          iconBox: "bg-info-soft text-info",
          description:
            "El margen de ganancia neta es el porcentaje de los ingresos que se convierte en utilidad neta. Mide la eficiencia de tu operación: a mayor margen, más rentable es tu negocio.",
          formula: "Margen de ganancia neta = (Utilidad neta / Ingresos brutos) × 100",
          totalLabel: "Margen de ganancia neta",
          totalValue: `${summary.revenue > 0 ? ((summary.netProfit / summary.revenue) * 100).toFixed(1) : 0}%`,
          searchPlaceholder: "",
        };
    }
  };

  const config = getKpiConfig();

  const marginPercent = summary.revenue > 0 ? (summary.netProfit / summary.revenue) * 100 : 0;

  // Nivel de salud financiera para el margen
  const getMarginHealth = (): { label: string; tone: BadgeTone; box: string; bar: string; desc: string } => {
    if (marginPercent >= 30) {
      return {
        label: "Rentabilidad sobresaliente",
        tone: "success",
        box: "bg-success-soft text-success",
        bar: "bg-success",
        desc: "Tu negocio tiene un excelente control de costos y una alta eficiencia operativa.",
      };
    } else if (marginPercent >= 15) {
      return {
        label: "Rentabilidad saludable",
        tone: "warning",
        box: "bg-warning-soft text-warning",
        bar: "bg-warning",
        desc: "El margen es adecuado para el estándar gastronómico. Hay espacio para optimizar.",
      };
    } else {
      return {
        label: "Alerta de rentabilidad",
        tone: "danger",
        box: "bg-danger-soft text-danger",
        bar: "bg-danger",
        desc: "El margen es bajo. Revisa tus precios de venta, costos de recetas (COGS) o gastos operativos.",
      };
    }
  };

  const marginHealth = getMarginHealth();

  const th = "sticky top-0 bg-surface-page px-3 py-2.5 text-xs font-bold text-ink-secondary";
  const td = "px-3 py-2.5 text-xs";

  const formulaRows: { label: string; value: string; sign: "+" | "-" }[] = [
    { label: "Ingresos brutos", value: format(summary.revenue), sign: "+" },
    { label: "Costo de insumos (COGS)", value: format(summary.cogs), sign: "-" },
    { label: "Gastos operativos (OpEx)", value: format(summary.expenses), sign: "-" },
    { label: "Pérdida por mermas", value: format(summary.waste), sign: "-" },
  ];

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth={kpiType === "profit" || kpiType === "margin" ? "sm" : "md"}
      PaperProps={{ sx: { borderRadius: "24px", boxShadow: "var(--shadow-overlay)" } }}
    >
      {/* Encabezado */}
      <header className="flex items-start justify-between gap-4 border-b border-line px-4 md:px-6 py-5">
        <div className="flex items-center gap-3">
          <div className={cn("rounded-md p-2", config.iconBox)}>{config.icon}</div>
          <div>
            <h2 className="text-lg font-extrabold text-ink">{config.title}</h2>
            <p className="text-xs text-ink-secondary">Auditoría y desglose financiero</p>
          </div>
        </div>
        <button
          onClick={onClose}
          aria-label="Cerrar"
          className="cursor-pointer rounded-full p-1.5 text-ink-secondary transition-colors hover:bg-surface-muted hover:text-ink"
        >
          <X className="size-5" />
        </button>
      </header>

      {/* Contenido */}
      <div className="flex flex-col gap-5 overflow-y-auto px-4 md:px-6 py-5">
        <div className="flex flex-col gap-2 rounded-md bg-surface-page p-4">
          <div className="flex gap-2">
            <Info className="mt-0.5 size-4 shrink-0 text-ink-secondary" />
            <p className="text-xs leading-relaxed text-ink-secondary">{config.description}</p>
          </div>
          <code className="self-start rounded-xs border border-line bg-surface-card px-2.5 py-1 font-sans text-[11px] font-bold text-ink">
            {config.formula}
          </code>
        </div>

        <div className="flex items-center justify-between rounded-md border border-line p-4">
          <span className="text-sm font-semibold text-ink-secondary">{config.totalLabel}</span>
          <span
            className={cn(
              "text-2xl font-extrabold",
              kpiType === "profit" && summary.netProfit < 0 ? "text-danger" : "text-ink",
            )}
          >
            {config.totalValue}
          </span>
        </div>

        {/* 1. Fórmula de la utilidad neta */}
        {kpiType === "profit" && (
          <div className="flex flex-col gap-2">
            <p className="text-[13px] font-bold text-ink">Cálculo realizado</p>
            <div className="divide-y divide-line rounded-md border border-line">
              {formulaRows.map((row) => (
                <div key={row.label} className="flex items-center justify-between px-4 py-3">
                  <span className="flex items-center gap-2 text-sm text-ink">
                    {row.sign === "+" ? (
                      <TrendingUp className="size-4 text-success" />
                    ) : (
                      <TrendingDown className="size-4 text-danger" />
                    )}
                    {row.label}
                  </span>
                  <span className={cn("text-sm font-bold", row.sign === "+" ? "text-success" : "text-danger")}>
                    {row.sign === "+" ? "+" : "−"}
                    {row.value}
                  </span>
                </div>
              ))}
              <div className="flex items-center justify-between bg-brand-soft px-4 py-3">
                <span className="flex items-center gap-2 text-sm font-extrabold text-ink">
                  <Coins className="size-4 text-brand-primary" />
                  Utilidad neta
                </span>
                <span className="text-base font-extrabold text-ink">{format(summary.netProfit)}</span>
              </div>
            </div>
          </div>
        )}

        {/* 2. Salud del margen */}
        {kpiType === "margin" && (
          <div className="flex flex-col gap-4">
            <div className={cn("flex flex-col gap-1.5 rounded-md p-4", marginHealth.box)}>
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-extrabold">Estado del margen</span>
                <Badge tone={marginHealth.tone} className="bg-surface-card">
                  {marginHealth.label}
                </Badge>
              </div>
              <p className="text-xs font-semibold">{marginHealth.desc}</p>
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between text-[11px] font-semibold text-ink-secondary">
                <span>0%</span>
                <span>Bajo (&lt;15%)</span>
                <span>Saludable (15%-30%)</span>
                <span>Excelente (&gt;30%)</span>
              </div>
              <div className="relative h-2 w-full overflow-hidden rounded-full bg-surface-muted">
                <div className="absolute inset-y-0 left-[15%] w-0.5 bg-line-strong" />
                <div className="absolute inset-y-0 left-[30%] w-0.5 bg-line-strong" />
                <div
                  className={cn("h-full transition-all duration-700", marginHealth.bar)}
                  style={{ width: `${Math.min(Math.max(marginPercent, 0), 100)}%` }}
                />
              </div>
            </div>

            <div className="flex flex-col gap-1 rounded-md bg-surface-page p-4 text-center">
              <p className="text-xs font-bold text-ink-secondary">En palabras simples</p>
              <p className="text-sm leading-normal text-ink">
                Por cada <span className="font-extrabold">$1.000</span> que entran por ventas, tu restaurante retiene{" "}
                <span className="font-extrabold text-brand-primary">
                  {format(Math.max(0, Math.round(marginPercent * 10)))}
                </span>{" "}
                como ganancia neta.
              </p>
              <p className="text-[11px] text-ink-secondary">
                Los otros {format(Math.max(0, 1000 - Math.round(marginPercent * 10)))} se van en materia prima, gastos y
                mermas.
              </p>
            </div>
          </div>
        )}

        {/* 3. Tablas con buscador */}
        {kpiType !== "profit" && kpiType !== "margin" && (
          <div className="flex flex-col gap-3">
            <TextField
              placeholder={config.searchPlaceholder}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              icon={<Search className="size-4" />}
              aria-label="Buscar"
            />

            {filteredData.length === 0 ? (
              <div className="rounded-md border border-dashed border-line-strong bg-surface-page py-7 md:py-12 text-center">
                <Calendar className="mx-auto mb-2 size-8 text-ink-disabled" />
                <p className="text-xs font-bold text-ink-secondary">No encontramos registros que coincidan.</p>
              </div>
            ) : (
              <div className="max-h-[350px] overflow-auto rounded-md border border-line custom-scroll">
                <table className="w-full border-collapse text-left text-ink">
                  <thead>
                    <tr className="border-b border-line">
                      {kpiType === "revenue" && (
                        <>
                          <th className={th}>Ticket</th>
                          <th className={th}>Cliente</th>
                          <th className={th}>Fecha</th>
                          <th className={cn(th, "text-right")}>Total</th>
                        </>
                      )}
                      {kpiType === "cogs" && (
                        <>
                          <th className={th}>Plato</th>
                          <th className={cn(th, "text-center")}>Cantidad</th>
                          <th className={cn(th, "text-right")}>Costo unit.</th>
                          <th className={cn(th, "text-right")}>Costo total</th>
                        </>
                      )}
                      {kpiType === "opex" && (
                        <>
                          <th className={th}>Fecha</th>
                          <th className={th}>Descripción</th>
                          <th className={th}>Categoría</th>
                          <th className={cn(th, "text-right")}>Monto</th>
                        </>
                      )}
                      {kpiType === "waste" && (
                        <>
                          <th className={th}>Fecha</th>
                          <th className={th}>Insumo</th>
                          <th className={cn(th, "text-center")}>Cantidad</th>
                          <th className={th}>Motivo</th>
                          <th className={cn(th, "text-right")}>Pérdida</th>
                        </>
                      )}
                    </tr>
                  </thead>
                  <tbody>
                    {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                    {filteredData.map((item: any, idx: number) => {
                      const rawDate = kpiType === "revenue" ? item.confirmedAt || item.createdAt : item.createdAt;
                      const date = formatDateTime(rawDate);
                      const productDisplayName = kpiType === "cogs" ? getProductDisplayName(item) : "";
                      const productDisplayImage =
                        kpiType === "cogs" ? item.image ?? item.product?.image ?? null : null;

                      return (
                        <tr
                          key={
                            item.id != null ? `${kpiType}-${item.id}` : `${kpiType}-${productDisplayName}-${idx}`
                          }
                          className="border-b border-line last:border-0 hover:bg-surface-page"
                        >
                          {kpiType === "revenue" && (
                            <>
                              <td className={cn(td, "font-extrabold")}>#{item.ticketNumber}</td>
                              <td className={cn(td, "font-semibold")}>{item.customerName}</td>
                              <td className={cn(td, "whitespace-nowrap text-ink-secondary")}>{date}</td>
                              <td className={cn(td, "text-right font-bold")}>{format(item.total)}</td>
                            </>
                          )}
                          {kpiType === "cogs" && (
                            <>
                              <td className={td}>
                                <div className="flex items-center gap-2 font-semibold">
                                  {productDisplayImage && (
                                    // eslint-disable-next-line @next/next/no-img-element
                                    <img
                                      src={productDisplayImage}
                                      alt={productDisplayName}
                                      className="size-6 shrink-0 rounded-xs bg-surface-muted object-cover"
                                    />
                                  )}
                                  <span className="max-w-[180px] truncate">{productDisplayName}</span>
                                </div>
                              </td>
                              <td className={cn(td, "text-center text-ink-secondary")}>{item.quantity} und.</td>
                              <td className={cn(td, "text-right text-ink-secondary")}>
                                {format(item.quantity > 0 ? item.cost / item.quantity : 0)}
                              </td>
                              <td className={cn(td, "text-right font-bold")}>{format(item.cost)}</td>
                            </>
                          )}
                          {kpiType === "opex" && (
                            <>
                              <td className={cn(td, "whitespace-nowrap text-ink-secondary")}>{date}</td>
                              <td className={cn(td, "font-semibold")}>{item.description}</td>
                              <td className={td}>
                                <Badge tone="neutral">{expenseCategories[item.category]?.label || item.category}</Badge>
                              </td>
                              <td className={cn(td, "text-right font-bold")}>{format(item.amount)}</td>
                            </>
                          )}
                          {kpiType === "waste" && (
                            <>
                              <td className={cn(td, "whitespace-nowrap text-ink-secondary")}>{date}</td>
                              <td className={cn(td, "font-bold")}>{item.ingredientName}</td>
                              <td className={cn(td, "text-center text-ink-secondary")}>
                                {item.quantity} <span className="text-[11px]">{item.ingredientUnit.toLowerCase()}</span>
                              </td>
                              <td
                                className={cn(td, "max-w-[140px] truncate text-ink-secondary")}
                                title={item.reason || ""}
                              >
                                {item.reason || "-"}
                              </td>
                              <td className={cn(td, "text-right font-bold text-danger")}>
                                {format(item.lossAmount)}
                              </td>
                            </>
                          )}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Pie */}
      <footer className="flex justify-end border-t border-line px-4 md:px-6 py-4">
        <Button variant="secondary" onClick={onClose}>
          Cerrar
        </Button>
      </footer>
    </Dialog>
  );
}

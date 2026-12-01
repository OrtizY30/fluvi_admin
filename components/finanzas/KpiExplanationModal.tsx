"use client";

import React, { useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  TextField,
  InputAdornment,
} from "@mui/material";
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
  RENT: { label: "Alquiler 🏠" },
  UTILITIES: { label: "Servicios Públicos 🔌" },
  SALARIES: { label: "Nómina/Personal 👥" },
  MARKETING: { label: "Publicidad/Marketing 📣" },
  MAINTENANCE: { label: "Mantenimiento 🛠️" },
  OTHER: { label: "Otros Gastos 📦" }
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
          title: "Desglose de Ingresos Brutos",
          icon: <DollarSign className="size-6 text-green-600" />,
          bgColor: "bg-green-50/50",
          iconBg: "bg-green-100",
          borderColor: "border-green-100",
          description:
            "Los ingresos brutos corresponden a la suma total de las ventas (pedidos confirmados o entregados) en el periodo de análisis seleccionado, sin deducir costos, impuestos ni gastos.",
          formula: "Total Ingresos = Suma(Total de Pedidos Confirmados / Entregados)",
          totalLabel: "Total Ingresos Brutos",
          totalValue: format(summary.revenue),
          searchPlaceholder: "Buscar por ticket o cliente...",
        };
      case "cogs":
        return {
          title: "Costo de Insumos (COGS)",
          icon: <Briefcase className="size-6 text-orange-600" />,
          bgColor: "bg-orange-50/50",
          iconBg: "bg-orange-100",
          borderColor: "border-orange-100",
          description:
            "El costo de insumos (Cost of Goods Sold) representa el valor de la materia prima que se consumió al preparar los platos vendidos. Se calcula sumando el costo de las recetas asociadas en el momento de la venta.",
          formula: "COGS = Suma(Cantidad Vendida × Costo de Receta de cada Plato)",
          totalLabel: "Total Costo de Insumos",
          totalValue: format(summary.cogs),
          searchPlaceholder: "Buscar por nombre del plato...",
        };
      case "profit":
        return {
          title: "Detalle de Utilidad Neta",
          icon: <Coins className="size-6 text-brand-primary" />,
          bgColor: "bg-brand-primary/5",
          iconBg: "bg-brand-primary/10",
          borderColor: "border-brand-primary/10",
          description:
            "La utilidad neta es la ganancia real y libre obtenida por el negocio durante el período, calculada restando todos los costos de recetas, gastos de operación y pérdidas por merma de los ingresos brutos.",
          formula: "Utilidad Neta = Ingresos Brutos - Costo de Insumos - Gastos Operativos - Mermas",
          totalLabel: "Utilidad Neta Real",
          totalValue: format(summary.netProfit),
          searchPlaceholder: "",
        };
      case "opex":
        return {
          title: "Egresos / Gastos Operativos (OpEx)",
          icon: <Layers className="size-6 text-purple-600" />,
          bgColor: "bg-purple-50/50",
          iconBg: "bg-purple-100",
          borderColor: "border-purple-100",
          description:
            "Los gastos operativos corresponden a los egresos necesarios para el funcionamiento diario del negocio (servicios públicos, nómina, alquiler, etc.) registrados en el período de análisis.",
          formula: "Gastos Operativos = Suma de Gastos Operativos Registrados",
          totalLabel: "Total Gastos Operativos",
          totalValue: format(summary.expenses),
          searchPlaceholder: "Buscar por descripción o categoría...",
        };
      case "waste":
        return {
          title: "Detalle de Pérdidas por Mermas",
          icon: <AlertTriangle className="size-6 text-red-600" />,
          bgColor: "bg-red-50/50",
          iconBg: "bg-red-100",
          borderColor: "border-red-100",
          description:
            "Las mermas representan la pérdida económica real derivada de ingredientes que se desecharon o dañaron en el inventario. Se valoran según el costo de adquisición del insumo.",
          formula: "Pérdida por Mermas = Suma(Cantidad Mermada × Costo del Insumo)",
          totalLabel: "Total Pérdida por Mermas",
          totalValue: format(summary.waste),
          searchPlaceholder: "Buscar por insumo o motivo...",
        };
      case "margin":
        return {
          title: "Análisis del Margen de Ganancia Neta",
          icon: <Percent className="size-6 text-blue-600" />,
          bgColor: "bg-blue-50/50",
          iconBg: "bg-blue-100",
          borderColor: "border-blue-100",
          description:
            "El margen de ganancia neta es el porcentaje de los ingresos totales que se convierte en utilidad neta. Mide la eficiencia operativa del negocio: a mayor margen, más rentable es tu operación.",
          formula: "Margen de Ganancia Neta = (Utilidad Neta / Ingresos Brutos) × 100",
          totalLabel: "Margen de Ganancia Neta",
          totalValue: `${summary.revenue > 0 ? ((summary.netProfit / summary.revenue) * 100).toFixed(1) : 0}%`,
          searchPlaceholder: "",
        };
    }
  };

  const config = getKpiConfig();

  const marginPercent = summary.revenue > 0 ? (summary.netProfit / summary.revenue) * 100 : 0;
  
  // Nivel de salud financiera para el Margen
  const getMarginHealth = () => {
    if (marginPercent >= 30) {
      return {
        label: "Rentabilidad Sobresaliente",
        color: "text-green-600 bg-green-50 border-green-200",
        barColor: "bg-green-500",
        desc: "Tu negocio tiene un excelente control de costos y una alta eficiencia operativa.",
      };
    } else if (marginPercent >= 15) {
      return {
        label: "Rentabilidad Saludable",
        color: "text-yellow-600 bg-yellow-50 border-yellow-200",
        barColor: "bg-yellow-500",
        desc: "El margen es adecuado para el estándar gastronómico. Hay espacio para optimizar.",
      };
    } else {
      return {
        label: "Alerta de Rentabilidad",
        color: "text-red-600 bg-red-50 border-red-200",
        barColor: "bg-red-500",
        desc: "El margen es bajo. Revisa tus precios de venta, costos de recetas (COGS) o gastos operativos.",
      };
    }
  };

  const marginHealth = getMarginHealth();

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth={kpiType === "profit" || kpiType === "margin" ? "sm" : "md"}
      PaperProps={{ sx: { borderRadius: "24px", p: 1 } }}
    >
      {/* Header */}
      <DialogTitle className="flex justify-between items-center pb-3 border-b border-gray-100">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-xl ${config.iconBg}`}>
            {config.icon}
          </div>
          <div>
            <Typography variant="h6" className="font-black text-gray-800">
              {config.title}
            </Typography>
            <Typography variant="caption" className="text-gray-500 font-bold">
              Auditoría y Desglose Financiero
            </Typography>
          </div>
        </div>
        <Button
          onClick={onClose}
          size="small"
          sx={{
            minWidth: "auto",
            p: 1,
            borderRadius: "50%",
            color: "gray.400",
          }}
        >
          <X size={20} />
        </Button>
      </DialogTitle>

      {/* Content */}
      <DialogContent className="pt-5 space-y-5">
        {/* Info Box */}
        <div className={`p-4 rounded-xl border ${config.borderColor} ${config.bgColor} space-y-2`}>
          <div className="flex gap-2">
            <Info className="size-4 text-neutral-600 shrink-0 mt-0.5" />
            <p className="text-xs text-neutral-600 font-semibold leading-relaxed">
              {config.description}
            </p>
          </div>
          <div className="text-[10px] text-neutral-500 font-bold bg-white/70 px-2.5 py-1 rounded-md inline-block border border-neutral-100">
            {config.formula}
          </div>
        </div>

        {/* Big Counter Widget */}
        <div className="bg-neutral-50 p-4 rounded-xl border border-neutral-200/60 flex justify-between items-center">
          <span className="text-xs font-bold text-neutral-500 uppercase tracking-wider">{config.totalLabel}</span>
          <span className={`text-2xl font-black ${kpiType === "profit" ? "text-brand-primary" : "text-neutral-800"}`}>
            {config.totalValue}
          </span>
        </div>

        {/* Conditional Details based on type */}

        {/* 1. MATH BREAKDOWN FOR NET PROFIT */}
        {kpiType === "profit" && (
          <div className="space-y-3 pt-2">
            <Typography className="text-xs font-bold text-gray-500 uppercase">Fórmula de Cálculo Realizada</Typography>
            <div className="space-y-2.5">
              {/* Ingresos */}
              <div className="flex justify-between items-center p-3 bg-green-50/40 border border-green-100 rounded-xl">
                <div className="flex items-center gap-2.5">
                  <div className="p-1 bg-green-100 rounded-lg text-green-700">
                    <TrendingUp className="size-4" />
                  </div>
                  <span className="text-xs font-bold text-neutral-700">Ingresos Brutos (+)</span>
                </div>
                <span className="text-sm font-extrabold text-green-600">+{format(summary.revenue)}</span>
              </div>

              {/* COGS */}
              <div className="flex justify-between items-center p-3 bg-orange-50/40 border border-orange-100 rounded-xl">
                <div className="flex items-center gap-2.5">
                  <div className="p-1 bg-orange-100 rounded-lg text-orange-700">
                    <TrendingDown className="size-4" />
                  </div>
                  <span className="text-xs font-bold text-neutral-700">Costo de Insumos (COGS) (-)</span>
                </div>
                <span className="text-sm font-extrabold text-orange-600">-{format(summary.cogs)}</span>
              </div>

              {/* OpEx */}
              <div className="flex justify-between items-center p-3 bg-purple-50/40 border border-purple-100 rounded-xl">
                <div className="flex items-center gap-2.5">
                  <div className="p-1 bg-purple-100 rounded-lg text-purple-700">
                    <TrendingDown className="size-4" />
                  </div>
                  <span className="text-xs font-bold text-neutral-700">Gastos Operativos (OpEx) (-)</span>
                </div>
                <span className="text-sm font-extrabold text-purple-600">-{format(summary.expenses)}</span>
              </div>

              {/* Mermas */}
              <div className="flex justify-between items-center p-3 bg-red-50/40 border border-red-100 rounded-xl">
                <div className="flex items-center gap-2.5">
                  <div className="p-1 bg-red-100 rounded-lg text-red-700">
                    <TrendingDown className="size-4" />
                  </div>
                  <span className="text-xs font-bold text-neutral-700">Pérdida por Mermas (-)</span>
                </div>
                <span className="text-sm font-extrabold text-red-600">-{format(summary.waste)}</span>
              </div>

              <div className="border-t border-dashed border-neutral-300 my-2"></div>

              {/* Utilidad Neta Resultante */}
              <div className="flex justify-between items-center p-4 bg-gradient-to-r from-brand-primary/5 to-transparent border border-brand-primary/20 rounded-xl">
                <div className="flex items-center gap-2.5">
                  <div className="p-1.5 bg-brand-primary/10 rounded-lg text-brand-primary">
                    <Coins className="size-5" />
                  </div>
                  <span className="text-sm font-black text-neutral-800">Utilidad Neta (=)</span>
                </div>
                <span className="text-lg font-black text-brand-primary">{format(summary.netProfit)}</span>
              </div>
            </div>
          </div>
        )}

        {/* 2. HEALTH BADGE AND EXPLANATION FOR MARGIN */}
        {kpiType === "margin" && (
          <div className="space-y-4 pt-2">
            <div className={`p-4 rounded-xl border ${marginHealth.color} space-y-1.5`}>
              <div className="flex justify-between items-center">
                <span className="text-xs font-black uppercase tracking-wider">Estado del Margen</span>
                <span className="text-xs font-bold bg-white px-2 py-0.5 rounded-full border border-current">{marginHealth.label}</span>
              </div>
              <p className="text-xs font-bold opacity-90">{marginHealth.desc}</p>
            </div>

            {/* Health Bar */}
            <div className="space-y-1">
              <div className="flex justify-between text-[10px] font-bold text-neutral-500">
                <span>0%</span>
                <span>Bajo (&lt;15%)</span>
                <span>Saludable (15%-30%)</span>
                <span>Excelente (&gt;30%)</span>
              </div>
              <div className="w-full bg-neutral-100 rounded-full h-3.5 border border-neutral-200 overflow-hidden relative">
                {/* Marcadores */}
                <div className="absolute left-[15%] top-0 bottom-0 w-0.5 bg-neutral-300"></div>
                <div className="absolute left-[30%] top-0 bottom-0 w-0.5 bg-neutral-300"></div>
                <div
                  className={`h-full ${marginHealth.barColor} transition-all duration-700`}
                  style={{ width: `${Math.min(Math.max(marginPercent, 0), 100)}%` }}
                ></div>
              </div>
            </div>

            {/* Intuitive breakdown */}
            <div className="p-4 bg-neutral-50 rounded-xl border border-neutral-200 text-center space-y-1">
              <p className="text-xs text-neutral-500 font-bold">Interpretación Simplificada:</p>
              <p className="text-sm font-semibold text-neutral-800 leading-normal">
                Por cada <span className="font-black text-neutral-900">$1.000 COP</span> que entran por ventas, tu restaurante retiene{" "}
                <span className="font-black text-brand-primary">{format(Math.max(0, Math.round(marginPercent * 10)))}</span> como ganancia neta pura.
              </p>
              <p className="text-[10px] text-neutral-400 font-bold">
                Los otros {format(Math.max(0, 1000 - Math.round(marginPercent * 10)))} son consumidos por costos de materia prima, gastos y mermas.
              </p>
            </div>
          </div>
        )}

        {/* 3. SEARCHABLE TABLES FOR LIST METRICS */}
        {kpiType !== "profit" && kpiType !== "margin" && (
          <div className="space-y-3">
            {/* Search Input */}
            <TextField
              fullWidth
              size="small"
              placeholder={config.searchPlaceholder}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Search className="size-4 text-gray-400" />
                  </InputAdornment>
                ),
                sx: { borderRadius: "12px", bgcolor: "neutral.50" },
              }}
            />

            {/* Empty State */}
            {filteredData.length === 0 ? (
              <div className="text-center py-12 bg-neutral-50 rounded-2xl border border-dashed border-neutral-200">
                <Calendar className="size-10 text-neutral-300 mx-auto mb-2" />
                <Typography className="text-neutral-400 text-xs font-bold">
                  No se encontraron registros coincidentes.
                </Typography>
              </div>
            ) : (
              /* Table */
              <TableContainer component={Paper} elevation={0} className="border border-neutral-100 rounded-xl overflow-hidden max-h-[350px]">
                <Table stickyHeader size="small">
                  <TableHead>
                    <TableRow>
                      {kpiType === "revenue" && (
                        <>
                          <TableCell className="font-bold text-gray-600 bg-gray-50 text-[10px] uppercase py-2.5">Ticket #</TableCell>
                          <TableCell className="font-bold text-gray-600 bg-gray-50 text-[10px] uppercase py-2.5">Cliente</TableCell>
                          <TableCell className="font-bold text-gray-600 bg-gray-50 text-[10px] uppercase py-2.5">Fecha</TableCell>
                          <TableCell className="font-bold text-gray-600 bg-gray-50 text-[10px] uppercase py-2.5 text-right">Total</TableCell>
                        </>
                      )}
                      {kpiType === "cogs" && (
                        <>
                          <TableCell className="font-bold text-gray-600 bg-gray-50 text-[10px] uppercase py-2.5">Plato / Producto</TableCell>
                          <TableCell className="font-bold text-gray-600 bg-gray-50 text-[10px] uppercase py-2.5 text-center">Cantidad</TableCell>
                          <TableCell className="font-bold text-gray-600 bg-gray-50 text-[10px] uppercase py-2.5 text-right">Costo Unit.</TableCell>
                          <TableCell className="font-bold text-gray-600 bg-gray-50 text-[10px] uppercase py-2.5 text-right">Costo Total</TableCell>
                        </>
                      )}
                      {kpiType === "opex" && (
                        <>
                          <TableCell className="font-bold text-gray-600 bg-gray-50 text-[10px] uppercase py-2.5">Fecha</TableCell>
                          <TableCell className="font-bold text-gray-600 bg-gray-50 text-[10px] uppercase py-2.5">Descripción</TableCell>
                          <TableCell className="font-bold text-gray-600 bg-gray-50 text-[10px] uppercase py-2.5">Categoría</TableCell>
                          <TableCell className="font-bold text-gray-600 bg-gray-50 text-[10px] uppercase py-2.5 text-right">Monto</TableCell>
                        </>
                      )}
                      {kpiType === "waste" && (
                        <>
                          <TableCell className="font-bold text-gray-600 bg-gray-50 text-[10px] uppercase py-2.5">Fecha</TableCell>
                          <TableCell className="font-bold text-gray-600 bg-gray-50 text-[10px] uppercase py-2.5">Insumo</TableCell>
                          <TableCell className="font-bold text-gray-600 bg-gray-50 text-[10px] uppercase py-2.5 text-center">Cantidad</TableCell>
                          <TableCell className="font-bold text-gray-600 bg-gray-50 text-[10px] uppercase py-2.5">Motivo</TableCell>
                          <TableCell className="font-bold text-gray-600 bg-gray-50 text-[10px] uppercase py-2.5 text-right">Pérdida</TableCell>
                        </>
                      )}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {filteredData.map((item: any, idx: number) => {
                      const rawDate =
                        kpiType === "revenue"
                          ? item.confirmedAt || item.createdAt
                          : item.createdAt;
                      const date = formatDateTime(rawDate);
                      const productDisplayName =
                        kpiType === "cogs" ? getProductDisplayName(item) : "";
                      const productDisplayImage =
                        kpiType === "cogs"
                          ? item.image ?? item.product?.image ?? null
                          : null;

                      return (
                        <TableRow
                          key={
                            item.id != null
                              ? `${kpiType}-${item.id}`
                              : `${kpiType}-${productDisplayName}-${idx}`
                          }
                          hover
                          className="transition-all"
                        >
                          {kpiType === "revenue" && (
                            <>
                              <TableCell className="py-2 text-xs font-black text-neutral-800">#{item.ticketNumber}</TableCell>
                              <TableCell className="py-2 text-xs font-bold text-neutral-600">{item.customerName}</TableCell>
                              <TableCell className="py-2 text-[10px] text-gray-400 font-semibold">{date}</TableCell>
                              <TableCell className="py-2 text-xs font-black text-right text-neutral-800">{format(item.total)}</TableCell>
                            </>
                          )}
                          {kpiType === "cogs" && (
                            <>
                              <TableCell className="py-2 text-xs font-bold text-neutral-800 flex items-center gap-2">
                                {productDisplayImage && (
                                  <img
                                    src={productDisplayImage}
                                    alt={productDisplayName}
                                    className="w-6 h-6 rounded object-cover bg-neutral-100 shrink-0"
                                  />
                                )}
                                <span className="truncate max-w-[150px]">{productDisplayName}</span>
                              </TableCell>
                              <TableCell className="py-2 text-xs font-bold text-center text-neutral-600">{item.quantity} und.</TableCell>
                              <TableCell className="py-2 text-xs text-right text-neutral-500">
                                {format(item.quantity > 0 ? item.cost / item.quantity : 0)}
                              </TableCell>
                              <TableCell className="py-2 text-xs font-black text-right text-neutral-800">{format(item.cost)}</TableCell>
                            </>
                          )}
                          {kpiType === "opex" && (
                            <>
                              <TableCell className="py-2 text-[10px] text-gray-400 font-semibold">{date}</TableCell>
                              <TableCell className="py-2 text-xs font-bold text-neutral-800">{item.description}</TableCell>
                              <TableCell className="py-2 text-[10px]">
                                <span className="px-2 py-0.5 rounded-full font-bold bg-neutral-100 text-neutral-600">
                                  {expenseCategories[item.category]?.label || item.category}
                                </span>
                              </TableCell>
                              <TableCell className="py-2 text-xs font-black text-right text-neutral-800">{format(item.amount)}</TableCell>
                            </>
                          )}
                          {kpiType === "waste" && (
                            <>
                              <TableCell className="py-2 text-[10px] text-gray-400 font-semibold whitespace-nowrap">{date}</TableCell>
                              <TableCell className="py-2 text-xs font-black text-neutral-800">{item.ingredientName}</TableCell>
                              <TableCell className="py-2 text-xs font-bold text-center text-neutral-600">
                                {item.quantity} <span className="text-[10px] text-gray-400">{item.ingredientUnit.toLowerCase()}</span>
                              </TableCell>
                              <TableCell className="py-2 text-[10px] text-neutral-500 font-bold max-w-[120px] truncate" title={item.reason || ""}>
                                {item.reason || "-"}
                              </TableCell>
                              <TableCell className="py-2 text-xs font-black text-right text-red-600">{format(item.lossAmount)}</TableCell>
                            </>
                          )}
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </div>
        )}
      </DialogContent>

      {/* Footer */}
      <DialogActions className="p-4 border-t border-gray-100">
        <Button
          onClick={onClose}
          variant="contained"
          sx={{
            borderRadius: "14px",
            textTransform: "none",
            fontWeight: "bold",
            bgcolor: "brand.primary",
            "&:hover": { bgcolor: "brand.hover" },
            px: 4,
          }}
        >
          Cerrar
        </Button>
      </DialogActions>
    </Dialog>
  );
}

"use client";

import React, { useState, useEffect } from "react";
import { useUserStore } from "@/store/useUserStore";
import { useBusinessStore } from "@/store/useBusinessStore";
import { formatCurrency } from "@/src/utils";
import { toast } from "react-toastify";
import {
  getFinanceSummary,
  getExpenses,
  createExpense,
  deleteExpense,
  getTopProducts,
  getPaymentMethods,
  getInventoryConsumption
} from "@/actions/finances/finances-actions";
import {
  TrendingUp,
  TrendingDown,
  Plus,
  Trash2,
  Calendar,
  DollarSign,
  Briefcase,
  AlertTriangle,
  RotateCcw,
  Percent,
  Layers,
  Coins,
  Info
} from "lucide-react";
import KpiExplanationModal, { OrderSummaryItem, WasteSummaryItem } from "./KpiExplanationModal";

interface SummaryData {
  revenue: number;
  cogs: number;
  grossProfit: number;
  expenses: number;
  waste: number;
  netProfit: number;
  prevPeriod: {
    revenue: number;
    cogs: number;
    grossProfit: number;
    expenses: number;
    waste: number;
    netProfit: number;
  };
}

interface DailyHistoryItem {
  date: string;
  ingresos: number;
  egresos: number;
  mermas: number;
}

interface ExpenseItem {
  id: number;
  description: string;
  amount: number;
  category: "RENT" | "UTILITIES" | "SALARIES" | "MARKETING" | "MAINTENANCE" | "OTHER";
  createdAt: string;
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

function formatDayInTz(dateStr: string, timeZone: string): string {
  const isDateOnly = /^\d{4}-\d{2}-\d{2}$/.test(dateStr);
  const dateObj = new Date(isDateOnly ? `${dateStr}T12:00:00Z` : dateStr);
  if (Number.isNaN(dateObj.getTime())) return dateStr;
  return new Intl.DateTimeFormat("es-ES", {
    day: "numeric",
    month: "short",
    timeZone,
  }).format(dateObj);
}

function formatDateInTz(dateStr: string, timeZone: string): string {
  const dateObj = new Date(dateStr);
  if (Number.isNaN(dateObj.getTime())) return "-";
  return new Intl.DateTimeFormat("es-ES", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone,
  }).format(dateObj);
}

function formatDateTimeInTz(dateStr: string, timeZone: string): string {
  const dateObj = new Date(dateStr);
  if (Number.isNaN(dateObj.getTime())) return "-";
  return new Intl.DateTimeFormat("es-ES", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    timeZone,
  }).format(dateObj);
}

function getProductDisplayName(prod: ProductProfitItem): string {
  return (
    prod.product?.name?.trim() ||
    prod.name?.trim() ||
    prod.productName?.trim() ||
    "Producto eliminado"
  );
}

interface PaymentMethodItem {
  method: string;
  amount: number;
  count: number;
}

interface InventoryConsumptionItem {
  id: number;
  quantity: number;
  type: "SALE" | "WASTE";
  reason: string | null;
  createdAt: string;
  ingredient: {
    name: string;
    unit: string;
  };
}

const expenseCategories = {
  RENT: { label: "Alquiler 🏠", color: "bg-blue-100 text-blue-800" },
  UTILITIES: { label: "Servicios Públicos 🔌", color: "bg-orange-100 text-orange-800" },
  SALARIES: { label: "Nómina/Personal 👥", color: "bg-purple-100 text-purple-800" },
  MARKETING: { label: "Publicidad/Marketing 📣", color: "bg-pink-100 text-pink-800" },
  MAINTENANCE: { label: "Mantenimiento 🛠️", color: "bg-yellow-100 text-yellow-800" },
  OTHER: { label: "Otros Gastos 📦", color: "bg-gray-100 text-gray-800" }
};

export default function FinancesDashboard() {
  const user = useUserStore((state) => state.user);
  const business = useBusinessStore((state) => state.business);
  const timezone = resolveSafeTimezone(business?.timezone);
  const country = user?.country || "colombia";
  const format = (val: number) => formatCurrency(val, country);

  // Estados de control
  const [activeTab, setActiveTab] = useState<"summary" | "expenses" | "menu" | "payments" | "inventory">("summary");
  const [range, setRange] = useState<string>("mes");
  const [startDate, setStartDate] = useState<string>("");
  const [endDate, setEndDate] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(true);

  // Estados de datos
  const [summary, setSummary] = useState<SummaryData | null>(null);
  const [dailyHistory, setDailyHistory] = useState<DailyHistoryItem[]>([]);
  const [expenses, setExpenses] = useState<ExpenseItem[]>([]);
  const [topProducts, setTopProducts] = useState<ProductProfitItem[]>([]);
  const [payments, setPayments] = useState<PaymentMethodItem[]>([]);
  const [inventoryConsumption, setInventoryConsumption] = useState<InventoryConsumptionItem[]>([]);
  const [consumptionSearch, setConsumptionSearch] = useState<string>("");
  const [orders, setOrders] = useState<OrderSummaryItem[]>([]);
  const [wastes, setWastes] = useState<WasteSummaryItem[]>([]);
  const [selectedKpiCard, setSelectedKpiCard] = useState<"revenue" | "cogs" | "profit" | "opex" | "waste" | "margin" | null>(null);

  // Formulario de gastos
  const [newExpDesc, setNewExpDesc] = useState<string>("");
  const [newExpAmount, setNewExpAmount] = useState<string>("");
  const [newExpCategory, setNewExpCategory] = useState<string>("UTILITIES");
  const [savingExpense, setSavingExpense] = useState<boolean>(false);

  // Carga inicial y filtros
  const loadData = async () => {
    try {
      setLoading(true);
      
      // Cargar resumen y datos históricos
      const sumResult = await getFinanceSummary(range, startDate, endDate);
      if (sumResult) {
        setSummary(sumResult.summary);
        setDailyHistory(sumResult.dailyHistory);
        setOrders(sumResult.orders || []);
        setWastes(sumResult.wastes || []);
      }

      // Cargar lista de gastos
      const expList = await getExpenses();
      setExpenses(expList);

      // Cargar rentabilidad de productos
      const prodResult = await getTopProducts(range, startDate, endDate);
      setTopProducts(prodResult);

      // Cargar desglose de pagos
      const payResult = await getPaymentMethods(range, startDate, endDate);
      setPayments(payResult);

      // Cargar consumo de inventario
      const consumptionResult = await getInventoryConsumption(range, startDate, endDate);
      setInventoryConsumption(consumptionResult);

    } catch (error) {
      console.error(error);
      toast.error("Error al cargar los datos financieros");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (range !== "custom") {
      loadData();
    }
  }, [range]);

  const handleApplyCustomDates = () => {
    if (!startDate || !endDate) {
      toast.warn("Por favor selecciona ambas fechas");
      return;
    }
    loadData();
  };

  // Crear gasto
  const handleCreateExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newExpDesc.trim() || !newExpAmount || parseFloat(newExpAmount) <= 0) {
      toast.warn("Completa los campos con valores válidos");
      return;
    }

    try {
      setSavingExpense(true);
      const res = await createExpense({
        description: newExpDesc.trim(),
        amount: parseFloat(newExpAmount),
        category: newExpCategory
      });

      if (res.error) {
        toast.error(res.error);
      } else {
        toast.success("Gasto registrado con éxito");
        setNewExpDesc("");
        setNewExpAmount("");
        loadData(); // Recargar todo
      }
    } catch (error) {
      toast.error("Error al guardar el gasto");
    } finally {
      setSavingExpense(false);
    }
  };

  // Eliminar gasto
  const handleDeleteExpense = async (id: number) => {
    if (!confirm("¿Estás seguro de eliminar este gasto operativo?")) return;
    try {
      const res = await deleteExpense(id);
      if (res.success) {
        toast.success("Gasto eliminado");
        loadData();
      } else {
        toast.error(res.error || "No se pudo eliminar");
      }
    } catch (error) {
      toast.error("Error al eliminar gasto");
    }
  };

  // Porcentaje de cambio para indicadores
  const getChangePercent = (current: number, prev: number) => {
    if (prev === 0) return current > 0 ? 100 : 0;
    return ((current - prev) / prev) * 100;
  };

  // Renderizar indicador de variación
  const renderTrendIndicator = (current: number, prev: number, isCost = false) => {
    const pct = getChangePercent(current, prev);
    if (pct === 0) return <span className="text-gray-400 text-xs font-semibold">Sin cambios</span>;

    const isGood = isCost ? pct < 0 : pct > 0;
    const color = isGood ? "text-green-600" : "text-red-600";
    const Icon = pct > 0 ? TrendingUp : TrendingDown;

    return (
      <span className={`inline-flex items-center gap-1 text-xs font-bold ${color}`}>
        <Icon className="size-3" />
        {pct > 0 ? "+" : ""}{pct.toFixed(1)}% vs período ant.
      </span>
    );
  };

  // Gráfico SVG dinámico de Ingresos vs Egresos
  const renderSvgChart = () => {
    if (dailyHistory.length === 0) {
      return (
        <div className="h-64 flex items-center justify-center text-gray-500">
          No hay datos para graficar en este periodo.
        </div>
      );
    }

    const width = 800;
    const height = 280;
    const padding = 45;

    // Calcular valores máximos para escalar la gráfica
    const maxVal = Math.max(
      ...dailyHistory.map(d => Math.max(d.ingresos, d.egresos + d.mermas)),
      1000 // mínimo para que no se divida por cero
    );

    // Mapeo a coordenadas SVG
    const getCoords = (index: number, val: number) => {
      const x = padding + (index / (dailyHistory.length - 1 || 1)) * (width - 2 * padding);
      const y = height - padding - (val / maxVal) * (height - 2 * padding);
      return { x, y };
    };

    // Construir los paths de líneas
    let incomePointsStr = "";
    let expensePointsStr = "";
    
    dailyHistory.forEach((day, i) => {
      const cInc = getCoords(i, day.ingresos);
      const cExp = getCoords(i, day.egresos + day.mermas);
      
      incomePointsStr += `${i === 0 ? "M" : "L"}${cInc.x},${cInc.y} `;
      expensePointsStr += `${i === 0 ? "M" : "L"}${cExp.x},${cExp.y} `;
    });

    // Construir áreas
    const incomeAreaStr = dailyHistory.length > 0
      ? `${incomePointsStr} L${getCoords(dailyHistory.length - 1, 0).x},${height - padding} L${getCoords(0, 0).x},${height - padding} Z`
      : "";

    const expenseAreaStr = dailyHistory.length > 0
      ? `${expensePointsStr} L${getCoords(dailyHistory.length - 1, 0).x},${height - padding} L${getCoords(0, 0).x},${height - padding} Z`
      : "";

    // Ejes y Grid
    const yGridLines = [0, 0.25, 0.5, 0.75, 1];

    return (
      <div className="w-full overflow-x-auto custom-scroll">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full min-w-[700px] h-auto">
          <defs>
            <linearGradient id="incomeGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10B981" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="expenseGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#EF4444" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#EF4444" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Líneas horizontales de fondo y etiquetas de Y */}
          {yGridLines.map((ratio, idx) => {
            const yVal = ratio * maxVal;
            const yPos = height - padding - ratio * (height - 2 * padding);
            return (
              <g key={idx}>
                <line
                  x1={padding}
                  y1={yPos}
                  x2={width - padding}
                  y2={yPos}
                  stroke="#E5E7EB"
                  strokeDasharray="4 4"
                />
                <text
                  x={padding - 8}
                  y={yPos + 4}
                  textAnchor="end"
                  className="text-[10px] fill-gray-500 font-semibold"
                >
                  {format(yVal)}
                </text>
              </g>
            );
          })}

          {/* Etiquetas horizontales X (Fechas) - Mostrar solo algunas para evitar empalme */}
          {dailyHistory.map((day, idx) => {
            if (dailyHistory.length > 10 && idx % Math.ceil(dailyHistory.length / 6) !== 0) return null;
            const c = getCoords(idx, 0);
            const formattedDate = formatDayInTz(day.date, timezone);
            return (
              <text
                key={idx}
                x={c.x}
                y={height - padding + 18}
                textAnchor="middle"
                className="text-[10px] fill-gray-500 font-semibold"
              >
                {formattedDate}
              </text>
            );
          })}

          {/* Áreas coloreadas */}
          {incomeAreaStr && <path d={incomeAreaStr} fill="url(#incomeGrad)" />}
          {expenseAreaStr && <path d={expenseAreaStr} fill="url(#expenseGrad)" />}

          {/* Líneas de Tendencia */}
          {incomePointsStr && (
            <path
              d={incomePointsStr}
              fill="none"
              stroke="#10B981"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}
          {expensePointsStr && (
            <path
              d={expensePointsStr}
              fill="none"
              stroke="#EF4444"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {/* Puntos interactivos / destacados */}
          {dailyHistory.map((day, idx) => {
            const isLast = idx === dailyHistory.length - 1;
            const isFirst = idx === 0;
            if (!isLast && !isFirst && dailyHistory.length > 15) return null;
            
            const cInc = getCoords(idx, day.ingresos);
            const cExp = getCoords(idx, day.egresos + day.mermas);

            return (
              <g key={idx}>
                {day.ingresos > 0 && <circle cx={cInc.x} cy={cInc.y} r="4" className="fill-green-600 stroke-white stroke-2" />}
                {(day.egresos + day.mermas) > 0 && <circle cx={cExp.x} cy={cExp.y} r="4" className="fill-red-600 stroke-white stroke-2" />}
              </g>
            );
          })}
        </svg>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      
      {/* Controles de Filtros */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white p-4 rounded-xl border border-gray-200/80 shadow-sm">
        <div className="flex items-center gap-2">
          <Calendar className="size-5 text-neutral-600" />
          <h2 className="font-bold text-neutral-800 text-lg">Período de Análisis</h2>
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          {/* Select de Rango Predefinido */}
          <select
            value={range}
            onChange={(e) => setRange(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-brand-primary"
          >
            <option value="hoy">Hoy</option>
            <option value="semana">Últimos 7 días</option>
            <option value="mes">Últimos 30 días</option>
            <option value="custom">Rango Personalizado</option>
          </select>

          {/* Inputs de Fechas para Custom */}
          {range === "custom" && (
            <div className="flex items-center gap-2 w-full sm:w-auto mt-2 sm:mt-0">
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="border border-gray-300 rounded-lg px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary"
              />
              <span className="text-gray-500 text-xs font-bold">al</span>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="border border-gray-300 rounded-lg px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary"
              />
              <button
                onClick={handleApplyCustomDates}
                className="bg-brand-primary text-white text-xs font-bold px-3 py-2 rounded-lg hover:bg-opacity-90 transition-all cursor-pointer"
              >
                Aplicar
              </button>
            </div>
          )}

          {/* Botón de Refrescar */}
          <button
            onClick={loadData}
            title="Refrescar datos"
            className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-all cursor-pointer"
          >
            <RotateCcw className="size-4 text-gray-600" />
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-brand-primary"></div>
          <p className="text-neutral-500 font-bold text-sm">Cargando reportes financieros...</p>
        </div>
      ) : (
        <>
          {/* Cartas de Métricas Principales */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            
            {/* Ingresos Brutos */}
            <div 
              onClick={() => setSelectedKpiCard("revenue")}
              className="bg-white p-5 rounded-xl border border-gray-200/80 shadow-sm flex flex-col justify-between h-36 cursor-pointer hover:shadow-md hover:-translate-y-0.5 active:translate-y-0 hover:border-green-300/60 transition-all duration-200 group"
            >
              <div className="flex justify-between items-start">
                <div>
                  <div className="flex items-center gap-1">
                    <p className="text-gray-500 text-[10px] font-bold uppercase tracking-wider">Ingresos Brutos</p>
                    <Info className="size-3 text-gray-400 group-hover:text-green-500 transition-colors" />
                  </div>
                  <h3 className="text-2xl font-black text-neutral-800 mt-1">{format(summary?.revenue || 0)}</h3>
                </div>
                <div className="p-2 bg-green-50 rounded-lg group-hover:bg-green-100 transition-colors">
                  <DollarSign className="size-5 text-green-600" />
                </div>
              </div>
              <div className="border-t border-gray-100 pt-2 flex justify-between items-center">
                {summary && renderTrendIndicator(summary.revenue, summary.prevPeriod.revenue)}
                <span className="text-[9px] text-gray-400 font-bold group-hover:text-green-600 transition-colors">Ver desglose ↗</span>
              </div>
            </div>

            {/* Margen de Utilidad Bruta */}
            <div 
              onClick={() => setSelectedKpiCard("cogs")}
              className="bg-white p-5 rounded-xl border border-gray-200/80 shadow-sm flex flex-col justify-between h-36 cursor-pointer hover:shadow-md hover:-translate-y-0.5 active:translate-y-0 hover:border-orange-300/60 transition-all duration-200 group"
            >
              <div className="flex justify-between items-start">
                <div>
                  <div className="flex items-center gap-1">
                    <p className="text-gray-500 text-[10px] font-bold uppercase tracking-wider">Costo de Insumos (COGS)</p>
                    <Info className="size-3 text-gray-400 group-hover:text-orange-500 transition-colors" />
                  </div>
                  <h3 className="text-2xl font-black text-neutral-800 mt-1">{format(summary?.cogs || 0)}</h3>
                </div>
                <div className="p-2 bg-orange-50 rounded-lg group-hover:bg-orange-100 transition-colors">
                  <Briefcase className="size-5 text-orange-600" />
                </div>
              </div>
              <div className="border-t border-gray-100 pt-2 flex justify-between items-center">
                {summary && renderTrendIndicator(summary.cogs, summary.prevPeriod.cogs, true)}
                {summary && summary.revenue > 0 ? (
                  <span className="text-[10px] bg-neutral-100 text-neutral-600 font-bold px-2 py-0.5 rounded-full">
                    Food Cost: {((summary.cogs / summary.revenue) * 100).toFixed(0)}%
                  </span>
                ) : (
                  <span className="text-[9px] text-gray-400 font-bold group-hover:text-orange-600 transition-colors">Ver desglose ↗</span>
                )}
              </div>
            </div>

            {/* Utilidad Neta */}
            <div 
              onClick={() => setSelectedKpiCard("profit")}
              className="p-5 rounded-xl border border-gray-200/80 shadow-sm flex flex-col justify-between h-36 bg-gradient-to-br from-white to-brand-primary/5 cursor-pointer hover:shadow-md hover:-translate-y-0.5 active:translate-y-0 hover:border-brand-primary/30 transition-all duration-200 group"
            >
              <div className="flex justify-between items-start">
                <div>
                  <div className="flex items-center gap-1">
                    <p className="text-gray-500 text-[10px] font-bold uppercase tracking-wider">Utilidad Neta (Ganancia)</p>
                    <Info className="size-3 text-gray-400 group-hover:text-brand-primary transition-colors" />
                  </div>
                  <h3 className="text-2xl font-black text-brand-primary mt-1">{format(summary?.netProfit || 0)}</h3>
                </div>
                <div className="p-2 bg-brand-primary/10 rounded-lg group-hover:bg-brand-primary/20 transition-colors">
                  <Coins className="size-5 text-brand-primary" />
                </div>
              </div>
              <div className="border-t border-gray-100 pt-2 flex justify-between items-center">
                {summary && renderTrendIndicator(summary.netProfit, summary.prevPeriod.netProfit)}
                <span className="text-[9px] text-gray-400 font-bold group-hover:text-brand-primary transition-colors">Ver desglose ↗</span>
              </div>
            </div>

            {/* Fila secundaria de costos y pérdidas */}
            <div 
              onClick={() => setSelectedKpiCard("opex")}
              className="bg-white p-5 rounded-xl border border-gray-200/80 shadow-sm flex flex-col justify-between h-32 md:col-span-1 cursor-pointer hover:shadow-md hover:-translate-y-0.5 active:translate-y-0 hover:border-purple-300/60 transition-all duration-200 group"
            >
              <div className="flex justify-between items-start">
                <div>
                  <div className="flex items-center gap-1">
                    <p className="text-gray-500 text-[10px] font-bold uppercase tracking-wider">Gastos Operativos (OpEx)</p>
                    <Info className="size-3 text-gray-400 group-hover:text-purple-500 transition-colors" />
                  </div>
                  <h4 className="text-xl font-bold text-neutral-800 mt-1">{format(summary?.expenses || 0)}</h4>
                </div>
                <div className="p-1.5 bg-purple-50 rounded-lg group-hover:bg-purple-100 transition-colors">
                  <Layers className="size-4 text-purple-600" />
                </div>
              </div>
              <div className="border-t border-gray-100 pt-1.5 flex justify-between items-center">
                {summary && renderTrendIndicator(summary.expenses, summary.prevPeriod.expenses, true)}
                <span className="text-[9px] text-gray-400 font-bold group-hover:text-purple-600 transition-colors">Ver desglose ↗</span>
              </div>
            </div>

            <div 
              onClick={() => setSelectedKpiCard("waste")}
              className="bg-white p-5 rounded-xl border border-gray-200/80 shadow-sm flex flex-col justify-between h-32 md:col-span-1 cursor-pointer hover:shadow-md hover:-translate-y-0.5 active:translate-y-0 hover:border-red-300/60 transition-all duration-200 group"
            >
              <div className="flex justify-between items-start">
                <div>
                  <div className="flex items-center gap-1">
                    <p className="text-gray-500 text-[10px] font-bold uppercase tracking-wider">Pérdida por Mermas</p>
                    <Info className="size-3 text-gray-400 group-hover:text-red-500 transition-colors" />
                  </div>
                  <h4 className="text-xl font-bold text-neutral-800 mt-1">{format(summary?.waste || 0)}</h4>
                </div>
                <div className="p-1.5 bg-red-50 rounded-lg group-hover:bg-red-100 transition-colors">
                  <AlertTriangle className="size-4 text-red-600" />
                </div>
              </div>
              <div className="border-t border-gray-100 pt-1.5 flex justify-between items-center">
                {summary && renderTrendIndicator(summary.waste, summary.prevPeriod.waste, true)}
                <span className="text-[9px] text-gray-400 font-bold group-hover:text-red-600 transition-colors">Ver desglose ↗</span>
              </div>
            </div>

            <div 
              onClick={() => setSelectedKpiCard("margin")}
              className="bg-white p-5 rounded-xl border border-gray-200/80 shadow-sm flex flex-col justify-between h-32 md:col-span-1 cursor-pointer hover:shadow-md hover:-translate-y-0.5 active:translate-y-0 hover:border-blue-300/60 transition-all duration-200 group"
            >
              <div className="flex justify-between items-start">
                <div>
                  <div className="flex items-center gap-1">
                    <p className="text-gray-500 text-[10px] font-bold uppercase tracking-wider">Margen de Ganancia Neta</p>
                    <Info className="size-3 text-gray-400 group-hover:text-blue-500 transition-colors" />
                  </div>
                  <h4 className="text-xl font-bold text-neutral-800 mt-1">
                    {summary && summary.revenue > 0 ? ((summary.netProfit / summary.revenue) * 100).toFixed(1) : 0}%
                  </h4>
                </div>
                <div className="p-1.5 bg-blue-50 rounded-lg group-hover:bg-blue-100 transition-colors">
                  <Percent className="size-4 text-blue-600" />
                </div>
              </div>
              <div className="border-t border-gray-100 pt-1.5 flex justify-between items-center">
                <span className="text-[10px] text-neutral-500 font-semibold truncate max-w-[70%]">De cada venta, es tu ganancia neta.</span>
                <span className="text-[9px] text-gray-400 font-bold group-hover:text-blue-600 transition-colors whitespace-nowrap">Ver análisis ↗</span>
              </div>
            </div>

          </div>

          {/* Navegación por Pestañas */}
          <div className="border-b border-gray-200 bg-white p-2 rounded-xl border flex flex-wrap gap-2">
            <button
              onClick={() => setActiveTab("summary")}
              className={`px-4 py-2 text-sm font-bold rounded-lg cursor-pointer transition-all ${
                activeTab === "summary"
                  ? "bg-brand-primary text-white"
                  : "text-neutral-600 hover:bg-neutral-100"
              }`}
            >
              Gráfico de Rendimiento
            </button>
            <button
              onClick={() => setActiveTab("expenses")}
              className={`px-4 py-2 text-sm font-bold rounded-lg cursor-pointer transition-all ${
                activeTab === "expenses"
                  ? "bg-brand-primary text-white"
                  : "text-neutral-600 hover:bg-neutral-100"
              }`}
            >
              Gastos Operativos
            </button>
            <button
              onClick={() => setActiveTab("menu")}
              className={`px-4 py-2 text-sm font-bold rounded-lg cursor-pointer transition-all ${
                activeTab === "menu"
                  ? "bg-brand-primary text-white"
                  : "text-neutral-600 hover:bg-neutral-100"
              }`}
            >
              Análisis de Menú
            </button>
            <button
              onClick={() => setActiveTab("payments")}
              className={`px-4 py-2 text-sm font-bold rounded-lg cursor-pointer transition-all ${
                activeTab === "payments"
                  ? "bg-brand-primary text-white"
                  : "text-neutral-600 hover:bg-neutral-100"
              }`}
            >
              Métodos de Pago
            </button>
            <button
              onClick={() => setActiveTab("inventory")}
              className={`px-4 py-2 text-sm font-bold rounded-lg cursor-pointer transition-all ${
                activeTab === "inventory"
                  ? "bg-brand-primary text-white"
                  : "text-neutral-600 hover:bg-neutral-100"
              }`}
            >
              Consumo de Inventario
            </button>
          </div>

          {/* Contenido de Pestañas */}
          <div className="bg-white p-6 rounded-xl border border-gray-200/80 shadow-sm">
            
            {/* PESTAÑA 1: Gráfico de Rendimiento */}
            {activeTab === "summary" && (
              <div className="space-y-4">
                <div className="flex justify-between items-center border-b pb-3">
                  <h3 className="font-bold text-neutral-800">Desempeño Diario</h3>
                  <div className="flex items-center gap-4 text-xs">
                    <span className="flex items-center gap-1.5 text-neutral-600 font-bold">
                      <span className="size-3 rounded-full bg-green-500 inline-block"></span>
                      Ingresos
                    </span>
                    <span className="flex items-center gap-1.5 text-neutral-600 font-bold">
                      <span className="size-3 rounded-full bg-red-500 inline-block"></span>
                      Egresos Totales (Gastos + Mermas)
                    </span>
                  </div>
                </div>
                {renderSvgChart()}
              </div>
            )}

            {/* PESTAÑA 2: Gastos Operativos */}
            {activeTab === "expenses" && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                
                {/* Formulario de Gastos */}
                <div className="lg:col-span-1 bg-neutral-50/50 p-5 rounded-xl border border-gray-200">
                  <h3 className="font-bold text-neutral-800 mb-4">Registrar Egreo / Gasto</h3>
                  <form onSubmit={handleCreateExpense} className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-neutral-600 mb-1">Descripción</label>
                      <input
                        type="text"
                        placeholder="Ej: Pago de luz local central"
                        value={newExpDesc}
                        onChange={(e) => setNewExpDesc(e.target.value)}
                        className="w-full text-sm border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-primary"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-neutral-600 mb-1">Monto (Valor)</label>
                      <input
                        type="number"
                        placeholder="Valor en pesos"
                        value={newExpAmount}
                        onChange={(e) => setNewExpAmount(e.target.value)}
                        className="w-full text-sm border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-primary"
                        required
                        min="0.01"
                        step="0.01"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-neutral-600 mb-1">Categoría</label>
                      <select
                        value={newExpCategory}
                        onChange={(e) => setNewExpCategory(e.target.value)}
                        className="w-full text-sm border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-primary"
                      >
                        {Object.entries(expenseCategories).map(([key, value]) => (
                          <option key={key} value={key}>
                            {value.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <button
                      type="submit"
                      disabled={savingExpense}
                      className="w-full bg-brand-primary text-white text-sm font-bold py-2.5 rounded-lg hover:bg-opacity-90 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:bg-gray-400"
                    >
                      <Plus className="size-4" />
                      {savingExpense ? "Guardando..." : "Registrar Gasto"}
                    </button>
                  </form>
                </div>

                {/* Lista de Gastos */}
                <div className="lg:col-span-2 space-y-4">
                  <h3 className="font-bold text-neutral-800">Gastos Registrados</h3>
                  {expenses.length === 0 ? (
                    <div className="p-8 text-center text-gray-500 border border-dashed rounded-xl bg-gray-50">
                      No se han registrado gastos operativos para este negocio aún.
                    </div>
                  ) : (
                    <div className="overflow-x-auto custom-scroll">
                      <table className="w-full border-collapse text-left text-sm text-neutral-600">
                        <thead>
                          <tr className="border-b border-gray-200 text-xs font-bold text-neutral-500 uppercase">
                            <th className="py-3 px-2">Fecha</th>
                            <th className="py-3 px-2">Descripción</th>
                            <th className="py-3 px-2">Categoría</th>
                            <th className="py-3 px-2 text-right">Monto</th>
                            <th className="py-3 px-2 text-center">Acción</th>
                          </tr>
                        </thead>
                        <tbody>
                          {expenses.map((exp) => (
                            <tr key={exp.id} className="border-b border-gray-100 hover:bg-gray-50/55 transition-all">
                              <td className="py-3 px-2 whitespace-nowrap text-xs">
                                {formatDateInTz(exp.createdAt, timezone)}
                              </td>
                              <td className="py-3 px-2 font-semibold text-neutral-800">{exp.description}</td>
                              <td className="py-3 px-2">
                                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${expenseCategories[exp.category]?.color || "bg-gray-100 text-gray-800"}`}>
                                  {expenseCategories[exp.category]?.label || exp.category}
                                </span>
                              </td>
                              <td className="py-3 px-2 text-right font-bold text-neutral-800">{format(exp.amount)}</td>
                              <td className="py-3 px-2 text-center">
                                <button
                                  onClick={() => handleDeleteExpense(exp.id)}
                                  className="text-red-500 hover:text-red-700 p-1 transition-all rounded hover:bg-red-50 inline-block cursor-pointer"
                                >
                                  <Trash2 className="size-4" />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

              </div>
            )}

            {/* PESTAÑA 3: Análisis de Rentabilidad del Menú */}
            {activeTab === "menu" && (
              <div className="space-y-4">
                <div className="border-b pb-3">
                  <h3 className="font-bold text-neutral-800">Rentabilidad de Platos</h3>
                  <p className="text-gray-500 text-xs">Productos ordenados por utilidad neta en el período. Identifica tus platos estrella y los de menor margen.</p>
                </div>

                {topProducts.length === 0 ? (
                  <div className="p-8 text-center text-gray-500 border border-dashed rounded-xl bg-gray-50">
                    No se han registrado ventas de productos en este período para calcular rentabilidad.
                  </div>
                ) : (
                  <div className="overflow-x-auto custom-scroll">
                    <table className="w-full border-collapse text-left text-sm text-neutral-600">
                      <thead>
                        <tr className="border-b border-gray-200 text-xs font-bold text-neutral-500 uppercase">
                          <th className="py-3 px-2">Plato / Producto</th>
                          <th className="py-3 px-2 text-center">Cant. Vendida</th>
                          <th className="py-3 px-2 text-right">Ingresos Brutos</th>
                          <th className="py-3 px-2 text-right">Costo Insumos (Receta)</th>
                          <th className="py-3 px-2 text-right">Utilidad</th>
                          <th className="py-3 px-2 text-center">Margen de Rentabilidad</th>
                        </tr>
                      </thead>
                      <tbody>
                        {topProducts.map((prod, idx) => {
                          const displayName = getProductDisplayName(prod);
                          const displayImage = prod.image ?? prod.product?.image ?? null;
                          const margin = prod.revenue > 0 ? (prod.profit / prod.revenue) * 100 : 0;
                          let marginColor = "bg-red-100 text-red-800";
                          let marginProgress = "bg-red-500";
                          if (margin >= 60) {
                            marginColor = "bg-green-100 text-green-800";
                            marginProgress = "bg-green-500";
                          } else if (margin >= 35) {
                            marginColor = "bg-yellow-100 text-yellow-800";
                            marginProgress = "bg-yellow-500";
                          }

                          return (
                            <tr
                              key={prod.id != null ? String(prod.id) : `deleted-${displayName}-${idx}`}
                              className="border-b border-gray-100 hover:bg-gray-50/55 transition-all"
                            >
                              <td className="py-3 px-2 font-semibold text-neutral-800 flex items-center gap-3">
                                {displayImage && (
                                  <img
                                    src={displayImage}
                                    alt={displayName}
                                    className="w-8 h-8 rounded-lg object-cover bg-neutral-100"
                                  />
                                )}
                                <span>{displayName}</span>
                              </td>
                              <td className="py-3 px-2 text-center font-bold">{prod.quantity} und.</td>
                              <td className="py-3 px-2 text-right font-semibold">{format(prod.revenue)}</td>
                              <td className="py-3 px-2 text-right text-gray-500">{format(prod.cost)}</td>
                              <td className="py-3 px-2 text-right font-bold text-neutral-800">{format(prod.profit)}</td>
                              <td className="py-3 px-2 text-center">
                                <div className="flex items-center justify-center gap-2">
                                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold whitespace-nowrap ${marginColor}`}>
                                    {margin.toFixed(0)}%
                                  </span>
                                  <div className="w-16 bg-gray-100 rounded-full h-1.5 hidden sm:block">
                                    <div
                                      className={`h-1.5 rounded-full ${marginProgress}`}
                                      style={{ width: `${Math.min(Math.max(margin, 0), 100)}%` }}
                                    ></div>
                                  </div>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* PESTAÑA 4: Métodos de Pago */}
            {activeTab === "payments" && (
              <div className="space-y-6">
                <div className="border-b pb-3">
                  <h3 className="font-bold text-neutral-800">Métodos de Pago más Utilizados</h3>
                  <p className="text-gray-500 text-xs">Ventas totales acumuladas según el método de pago especificado en la orden.</p>
                </div>

                {payments.length === 0 ? (
                  <div className="p-8 text-center text-gray-500 border border-dashed rounded-xl bg-gray-50">
                    No hay registro de cobros en el período actual.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                    
                    {/* Lista y Barras de Progreso */}
                    <div className="space-y-4">
                      {payments.map((p, idx) => {
                        const maxAmt = Math.max(...payments.map(item => item.amount), 1);
                        const pct = (p.amount / maxAmt) * 100;
                        return (
                          <div key={idx} className="space-y-1.5">
                            <div className="flex justify-between text-sm">
                              <span className="font-bold text-neutral-700 capitalize">{p.method}</span>
                              <span className="font-bold text-neutral-800">{format(p.amount)} <span className="text-[10px] text-gray-400">({p.count} ped.)</span></span>
                            </div>
                            <div className="w-full bg-gray-100 rounded-full h-3">
                              <div
                                className="bg-brand-primary h-3 rounded-full transition-all duration-500"
                                style={{ width: `${pct}%` }}
                              ></div>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Resumen Visual */}
                    <div className="bg-neutral-50 p-6 rounded-xl border border-gray-200 text-center space-y-4">
                      <h4 className="font-bold text-neutral-700 text-sm">Distribución Porcentual</h4>
                      <div className="flex flex-wrap items-center justify-center gap-6">
                        {payments.map((p, idx) => {
                          const totalAmt = payments.reduce((acc, item) => acc + item.amount, 0);
                          const pct = totalAmt > 0 ? (p.amount / totalAmt) * 100 : 0;
                          return (
                            <div key={idx} className="flex flex-col items-center">
                              <span className="text-2xl font-black text-brand-primary">{pct.toFixed(0)}%</span>
                              <span className="text-xs text-neutral-500 font-bold capitalize">{p.method}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                  </div>
                )}
              </div>
            )}

            {/* PESTAÑA 5: Consumo de Inventario */}
            {activeTab === "inventory" && (
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 border-b pb-3">
                  <div>
                    <h3 className="font-bold text-neutral-800">Consumo de Insumos</h3>
                    <p className="text-gray-500 text-xs">
                      Detalle de materia prima que ha salido de inventario debido a ventas y mermas en este periodo.
                    </p>
                  </div>
                  <div className="w-full sm:w-64">
                    <input
                      type="text"
                      placeholder="Buscar insumo o ticket..."
                      value={consumptionSearch}
                      onChange={(e) => setConsumptionSearch(e.target.value)}
                      className="w-full text-sm border border-gray-300 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-brand-primary"
                    />
                  </div>
                </div>

                {/* Filtrar y renderizar */}
                {(() => {
                  const filtered = inventoryConsumption.filter(item => {
                    const term = consumptionSearch.toLowerCase();
                    return (
                      item.ingredient.name.toLowerCase().includes(term) ||
                      (item.reason && item.reason.toLowerCase().includes(term))
                    );
                  });

                  if (filtered.length === 0) {
                    return (
                      <div className="p-8 text-center text-gray-500 border border-dashed rounded-xl bg-gray-50">
                        {consumptionSearch
                          ? `No se encontraron resultados para "${consumptionSearch}"`
                          : "No hay registro de consumo de inventario para este periodo."}
                      </div>
                    );
                  }

                  return (
                    <div className="overflow-x-auto custom-scroll">
                      <table className="w-full border-collapse text-left text-sm text-neutral-600">
                        <thead>
                          <tr className="border-b border-gray-200 text-xs font-bold text-neutral-500 uppercase">
                            <th className="py-3 px-2">Fecha/Hora</th>
                            <th className="py-3 px-2">Insumo</th>
                            <th className="py-3 px-2 text-center">Tipo</th>
                            <th className="py-3 px-2 text-right">Cant. Descontada</th>
                            <th className="py-3 px-2">Motivo / Plato implicado</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filtered.map((item) => {
                            const formattedDate = formatDateTimeInTz(item.createdAt, timezone);

                            const isWaste = item.type === "WASTE";
                            const typeLabel = isWaste ? "Merma" : "Venta";
                            const typeColor = isWaste 
                              ? "bg-red-100 text-red-800" 
                              : "bg-amber-100 text-amber-800";

                            return (
                              <tr key={item.id} className="border-b border-gray-100 hover:bg-gray-50/55 transition-all">
                                <td className="py-3 px-2 text-xs whitespace-nowrap">{formattedDate}</td>
                                <td className="py-3 px-2 font-bold text-neutral-800">{item.ingredient.name}</td>
                                <td className="py-3 px-2 text-center">
                                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${typeColor}`}>
                                    {typeLabel}
                                  </span>
                                </td>
                                <td className="py-3 px-2 text-right font-black text-red-600">
                                  -{item.quantity.toFixed(1)} <span className="text-[10px] text-gray-400 font-semibold">{item.ingredient.unit.toLowerCase()}</span>
                                </td>
                                <td className="py-3 px-2 text-xs font-semibold text-neutral-700">{item.reason || "-"}</td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  );
                })()}
              </div>
            )}

          </div>
        </>
      )}

      {/* Modal Explicativo de KPIs */}
      <KpiExplanationModal
        open={selectedKpiCard !== null}
        onClose={() => setSelectedKpiCard(null)}
        kpiType={selectedKpiCard}
        summary={summary}
        orders={orders}
        expenses={expenses}
        wastes={wastes}
        topProducts={topProducts}
        country={country}
        timezone={timezone}
      />

    </div>
  );
}

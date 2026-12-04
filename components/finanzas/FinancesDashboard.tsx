"use client";

import React, { useState, useEffect } from "react";
import { useUserStore } from "@/store/useUserStore";
import { useBusinessStore } from "@/store/useBusinessStore";
import { formatCurrency } from "@/src/utils";
import { toast } from "@/src/lib/toast";
import {
  getFinanceSummary,
  getExpenses,
  createExpense,
  deleteExpense,
  getTopProducts,
  getPaymentMethods,
  getInventoryConsumption
} from "@/actions/finances/finances-actions";
import { TrendingUp, TrendingDown, Plus, Trash2, RotateCcw, Search, ArrowUpRight } from "lucide-react";
import {
  Badge,
  Button,
  Card,
  PageHeader,
  SelectField,
  StatCard,
  Tabs,
  TextField,
  cn,
  type BadgeTone,
} from "@/components/ui/fluvi";
import KpiExplanationModal, { OrderSummaryItem, WasteSummaryItem } from "./KpiExplanationModal";
import DailyPerformanceChart from "./DailyPerformanceChart";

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


const expenseCategories: Record<ExpenseItem["category"], { label: string; tone: BadgeTone }> = {
  RENT: { label: "Alquiler", tone: "info" },
  UTILITIES: { label: "Servicios públicos", tone: "warning" },
  SALARIES: { label: "Nómina / personal", tone: "brand" },
  MARKETING: { label: "Publicidad / marketing", tone: "accent" },
  MAINTENANCE: { label: "Mantenimiento", tone: "neutral" },
  OTHER: { label: "Otros gastos", tone: "neutral" },
};

type KpiKey = "revenue" | "cogs" | "profit" | "opex" | "waste" | "margin";

const PERIODS = [
  { key: "hoy", label: "Hoy" },
  { key: "semana", label: "7 días" },
  { key: "mes", label: "30 días" },
  { key: "custom", label: "Personalizado" },
];

const TABS = [
  { key: "summary", label: "Rendimiento" },
  { key: "expenses", label: "Gastos operativos" },
  { key: "menu", label: "Análisis de menú" },
  { key: "payments", label: "Métodos de pago" },
  { key: "inventory", label: "Consumo de inventario" },
];

const th = "px-3 py-2.5 text-xs font-bold text-ink-secondary";
const td = "px-3 py-3";

function EmptyState({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-md border border-dashed border-line-strong bg-surface-page p-8 text-center text-sm text-ink-secondary">
      {children}
    </div>
  );
}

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
    } catch {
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
    } catch {
      toast.error("Error al eliminar gasto");
    }
  };

  // Porcentaje de cambio para indicadores
  const getChangePercent = (current: number, prev: number) => {
    if (prev === 0) return current > 0 ? 100 : 0;
    return ((current - prev) / prev) * 100;
  };

  // Variación vs período anterior. `lowerIsBetter` para costos (COGS, OpEx, mermas).
  const renderTrend = (current: number, prev: number, lowerIsBetter = false) => {
    const pct = getChangePercent(current, prev);
    if (pct === 0) return <Badge tone="neutral" dot={false}>Sin cambios</Badge>;
    const isGood = lowerIsBetter ? pct < 0 : pct > 0;
    const Icon = pct > 0 ? TrendingUp : TrendingDown;
    return (
      <Badge tone={isGood ? "success" : "danger"} dot={false}>
        <Icon className="size-3" />
        {pct > 0 ? "+" : ""}
        {pct.toFixed(1)}% vs período anterior
      </Badge>
    );
  };

  const marginPct = summary && summary.revenue > 0 ? (summary.netProfit / summary.revenue) * 100 : 0;
  const prevMarginPct =
    summary && summary.prevPeriod.revenue > 0
      ? (summary.prevPeriod.netProfit / summary.prevPeriod.revenue) * 100
      : 0;

  const renderMarginTrend = () => {
    const diff = marginPct - prevMarginPct;
    if (Math.abs(diff) < 0.05) return <Badge tone="neutral" dot={false}>Sin cambios</Badge>;
    const Icon = diff > 0 ? TrendingUp : TrendingDown;
    return (
      <Badge tone={diff > 0 ? "success" : "danger"} dot={false}>
        <Icon className="size-3" />
        {diff > 0 ? "+" : ""}
        {diff.toFixed(1)} pts vs período anterior
      </Badge>
    );
  };

  const kpis: { key: KpiKey; label: string; value: string; trend: React.ReactNode; tone?: "danger" }[] = [
    {
      key: "revenue",
      label: "Ingresos brutos",
      value: format(summary?.revenue || 0),
      trend: summary && renderTrend(summary.revenue, summary.prevPeriod.revenue),
    },
    {
      key: "cogs",
      label: "Costo de insumos (COGS)",
      value: format(summary?.cogs || 0),
      trend: summary && renderTrend(summary.cogs, summary.prevPeriod.cogs, true),
    },
    {
      key: "profit",
      label: "Utilidad neta",
      value: format(summary?.netProfit || 0),
      trend: summary && renderTrend(summary.netProfit, summary.prevPeriod.netProfit),
      tone: (summary?.netProfit ?? 0) < 0 ? "danger" : undefined,
    },
    {
      key: "opex",
      label: "Gastos operativos (OpEx)",
      value: format(summary?.expenses || 0),
      trend: summary && renderTrend(summary.expenses, summary.prevPeriod.expenses, true),
    },
    {
      key: "waste",
      label: "Pérdida por mermas",
      value: format(summary?.waste || 0),
      trend: summary && renderTrend(summary.waste, summary.prevPeriod.waste, true),
    },
    {
      key: "margin",
      label: "Margen de ganancia neta",
      value: `${marginPct.toFixed(1)}%`,
      trend: summary && renderMarginTrend(),
    },
  ];

  // Totales de gastos por categoría (sobre la lista registrada)
  const expenseTotals = expenses.reduce<Partial<Record<ExpenseItem["category"], number>>>((acc, exp) => {
    acc[exp.category] = (acc[exp.category] ?? 0) + exp.amount;
    return acc;
  }, {});

  const paymentsTotal = payments.reduce((acc, item) => acc + item.amount, 0);

  const filteredConsumption = inventoryConsumption.filter((item) => {
    const term = consumptionSearch.toLowerCase();
    return (
      item.ingredient.name.toLowerCase().includes(term) ||
      (item.reason && item.reason.toLowerCase().includes(term))
    );
  });

  const searchField = (className: string) => (
    <TextField
      type="text"
      placeholder="Buscar insumo o motivo..."
      value={consumptionSearch}
      onChange={(e) => setConsumptionSearch(e.target.value)}
      icon={<Search className="size-4" />}
      className={className}
      aria-label="Buscar insumo"
    />
  );

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Finanzas"
        subtitle="Ingresos, costos y utilidad de tu restaurante"
        actions={
          <>
            <div
              role="radiogroup"
              aria-label="Período de análisis"
              className="flex rounded-md border border-line bg-surface-card p-1"
            >
              {PERIODS.map((p) => {
                const active = range === p.key;
                return (
                  <button
                    key={p.key}
                    role="radio"
                    aria-checked={active}
                    onClick={() => setRange(p.key)}
                    className={cn(
                      "h-8 cursor-pointer rounded-sm px-3 text-[13px] font-bold transition-colors",
                      active ? "bg-ink text-white" : "text-ink-secondary hover:bg-surface-muted hover:text-ink",
                    )}
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>
            <Button
              variant="secondary"
              size="sm"
              onClick={loadData}
              title="Refrescar datos"
              aria-label="Refrescar datos"
              icon={<RotateCcw className={cn("size-4", loading && "animate-spin")} />}
            />
          </>
        }
      />

      {range === "custom" && (
        <Card padded={false} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-end">
          <TextField
            type="date"
            label="Desde"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="sm:max-w-48"
          />
          <TextField
            type="date"
            label="Hasta"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="sm:max-w-48"
          />
          <Button variant="secondary" onClick={handleApplyCustomDates}>
            Aplicar
          </Button>
        </Card>
      )}

      {loading ? (
        <div className="flex flex-col items-center justify-center gap-3 py-20">
          <div className="size-10 animate-spin rounded-full border-2 border-brand-primary border-t-transparent" />
          <p className="text-sm font-bold text-ink-secondary">Cargando reportes financieros...</p>
        </div>
      ) : (
        <>
          {/* Indicadores */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {kpis.map((k) => (
              <StatCard
                key={k.key}
                label={k.label}
                value={k.value}
                tone={k.tone}
                footer={
                  <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
                    {k.trend}
                    <button
                      onClick={() => setSelectedKpiCard(k.key)}
                      className="inline-flex cursor-pointer items-center gap-0.5 text-xs font-bold text-brand-primary hover:text-brand-hover"
                    >
                      Ver desglose <ArrowUpRight className="size-3.5" />
                    </button>
                  </div>
                }
              />
            ))}
          </div>

          <Tabs items={TABS} value={activeTab} onChange={(key) => setActiveTab(key as typeof activeTab)} />

          {/* PESTAÑA: Rendimiento */}
          {activeTab === "summary" && (
            <Card
              title="Desempeño diario"
              description="Ingresos vs egresos del período seleccionado"
              actions={
                <div className="hidden items-center gap-4 text-xs font-semibold text-ink-secondary sm:flex">
                  <span className="flex items-center gap-1.5">
                    <span className="inline-block h-0.5 w-4 rounded-full bg-chart-income" />
                    Ingresos
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="inline-block w-4 border-t-2 border-dashed border-chart-expense" />
                    Egresos (gastos + mermas)
                  </span>
                </div>
              }
            >
              <DailyPerformanceChart
                data={dailyHistory}
                format={format}
                formatDay={(d) => formatDayInTz(d, timezone)}
              />
            </Card>
          )}

          {/* PESTAÑA: Gastos operativos */}
          {activeTab === "expenses" && (
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
              <Card title="Registrar gasto" className="lg:col-span-1 lg:self-start">
                <form onSubmit={handleCreateExpense} className="flex flex-col gap-4">
                  <TextField
                    label="Descripción"
                    type="text"
                    placeholder="Ej: Pago de luz del local"
                    value={newExpDesc}
                    onChange={(e) => setNewExpDesc(e.target.value)}
                    required
                  />
                  <TextField
                    label="Monto"
                    type="number"
                    prefix="$"
                    placeholder="0"
                    value={newExpAmount}
                    onChange={(e) => setNewExpAmount(e.target.value)}
                    required
                    min="0.01"
                    step="0.01"
                  />
                  <SelectField
                    label="Categoría"
                    value={newExpCategory}
                    onChange={(e) => setNewExpCategory(e.target.value)}
                  >
                    {Object.entries(expenseCategories).map(([key, value]) => (
                      <option key={key} value={key}>
                        {value.label}
                      </option>
                    ))}
                  </SelectField>
                  <Button type="submit" fullWidth loading={savingExpense} icon={<Plus className="size-4" />}>
                    {savingExpense ? "Guardando..." : "Registrar gasto"}
                  </Button>
                </form>
              </Card>

              <div className="flex flex-col gap-5 lg:col-span-2">
                {expenses.length > 0 && (
                  <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
                    {(Object.keys(expenseCategories) as ExpenseItem["category"][])
                      .filter((cat) => expenseTotals[cat])
                      .map((cat) => (
                        <div
                          key={cat}
                          className="flex flex-col gap-1.5 rounded-md border border-line bg-surface-card p-3"
                        >
                          <Badge tone={expenseCategories[cat].tone} className="self-start">
                            {expenseCategories[cat].label}
                          </Badge>
                          <span className="text-lg font-extrabold text-ink">{format(expenseTotals[cat] ?? 0)}</span>
                        </div>
                      ))}
                  </div>
                )}

                <Card title="Gastos registrados">
                  {expenses.length === 0 ? (
                    <EmptyState>Aún no has registrado gastos operativos.</EmptyState>
                  ) : (
                    <div className="overflow-x-auto custom-scroll">
                      <table className="w-full border-collapse text-left text-sm text-ink">
                        <thead>
                          <tr className="border-b border-line bg-surface-page">
                            <th className={th}>Fecha</th>
                            <th className={th}>Descripción</th>
                            <th className={th}>Categoría</th>
                            <th className={cn(th, "text-right")}>Monto</th>
                            <th className={cn(th, "text-center")}>
                              <span className="sr-only">Acciones</span>
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {expenses.map((exp) => (
                            <tr key={exp.id} className="border-b border-line last:border-0 hover:bg-surface-page">
                              <td className={cn(td, "whitespace-nowrap text-xs text-ink-secondary")}>
                                {formatDateInTz(exp.createdAt, timezone)}
                              </td>
                              <td className={cn(td, "font-semibold")}>{exp.description}</td>
                              <td className={td}>
                                <Badge tone={expenseCategories[exp.category]?.tone ?? "neutral"}>
                                  {expenseCategories[exp.category]?.label || exp.category}
                                </Badge>
                              </td>
                              <td className={cn(td, "text-right font-bold")}>{format(exp.amount)}</td>
                              <td className={cn(td, "text-center")}>
                                <button
                                  onClick={() => handleDeleteExpense(exp.id)}
                                  aria-label="Eliminar gasto"
                                  title="Eliminar gasto"
                                  className="inline-flex cursor-pointer rounded-sm p-1.5 text-danger transition-colors hover:bg-danger-soft"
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
                </Card>
              </div>
            </div>
          )}

          {/* PESTAÑA: Análisis de menú */}
          {activeTab === "menu" && (
            <Card
              title="Rentabilidad de platos"
              description="Productos ordenados por utilidad en el período. Identifica tus platos estrella y los de menor margen."
            >
              {topProducts.length === 0 ? (
                <EmptyState>No hay ventas de productos en este período para calcular la rentabilidad.</EmptyState>
              ) : (
                <div className="overflow-x-auto custom-scroll">
                  <table className="w-full border-collapse text-left text-sm text-ink">
                    <thead>
                      <tr className="border-b border-line bg-surface-page">
                        <th className={th}>Plato</th>
                        <th className={cn(th, "text-center")}>Cant. vendida</th>
                        <th className={cn(th, "text-right")}>Ingresos</th>
                        <th className={cn(th, "text-right")}>Costo insumos</th>
                        <th className={cn(th, "text-right")}>Utilidad</th>
                        <th className={cn(th, "text-center")}>Margen</th>
                      </tr>
                    </thead>
                    <tbody>
                      {topProducts.map((prod, idx) => {
                        const displayName = getProductDisplayName(prod);
                        const displayImage = prod.image ?? prod.product?.image ?? null;
                        const margin = prod.revenue > 0 ? (prod.profit / prod.revenue) * 100 : 0;
                        const marginTone: BadgeTone = margin >= 60 ? "success" : margin >= 35 ? "warning" : "danger";

                        return (
                          <tr
                            key={prod.id != null ? String(prod.id) : `deleted-${displayName}-${idx}`}
                            className="border-b border-line last:border-0 hover:bg-surface-page"
                          >
                            <td className={td}>
                              <div className="flex items-center gap-3 font-semibold">
                                {displayImage && (
                                  // eslint-disable-next-line @next/next/no-img-element
                                  <img
                                    src={displayImage}
                                    alt={displayName}
                                    className="size-8 rounded-sm bg-surface-muted object-cover"
                                  />
                                )}
                                <span>{displayName}</span>
                              </div>
                            </td>
                            <td className={cn(td, "text-center text-ink-secondary")}>{prod.quantity} und.</td>
                            <td className={cn(td, "text-right font-semibold")}>{format(prod.revenue)}</td>
                            <td className={cn(td, "text-right text-ink-secondary")}>{format(prod.cost)}</td>
                            <td className={cn(td, "text-right font-bold")}>{format(prod.profit)}</td>
                            <td className={cn(td, "text-center")}>
                              <Badge tone={marginTone} dot={false}>
                                {margin.toFixed(0)}%
                              </Badge>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </Card>
          )}

          {/* PESTAÑA: Métodos de pago */}
          {activeTab === "payments" && (
            <Card
              title="Métodos de pago"
              description="Participación en las ventas del período según el método de pago de cada pedido."
            >
              {payments.length === 0 ? (
                <EmptyState>No hay cobros registrados en este período.</EmptyState>
              ) : (
                <div className="flex max-w-2xl flex-col gap-5">
                  {payments.map((p, idx) => {
                    const pct = paymentsTotal > 0 ? (p.amount / paymentsTotal) * 100 : 0;
                    return (
                      <div key={idx} className="flex flex-col gap-2">
                        <div className="flex items-baseline justify-between gap-3 text-sm">
                          <span className="font-bold capitalize text-ink">{p.method}</span>
                          <span className="text-ink-secondary">
                            <span className="font-bold text-ink">{pct.toFixed(0)}%</span> · {format(p.amount)}{" "}
                            <span className="text-xs">({p.count} ped.)</span>
                          </span>
                        </div>
                        <div className="h-2 w-full rounded-full bg-surface-muted">
                          <div
                            className="h-2 rounded-full bg-brand-primary transition-all duration-500"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </Card>
          )}

          {/* PESTAÑA: Consumo de inventario */}
          {activeTab === "inventory" && (
            <Card
              title="Consumo de insumos"
              description="Materia prima que salió del inventario por ventas y mermas en este período."
              actions={searchField("hidden w-64 sm:flex")}
            >
              {searchField("mb-4 sm:hidden")}
              {filteredConsumption.length === 0 ? (
                <EmptyState>
                  {consumptionSearch
                    ? `No encontramos resultados para "${consumptionSearch}"`
                    : "No hay consumo de inventario registrado en este período."}
                </EmptyState>
              ) : (
                <div className="overflow-x-auto custom-scroll">
                  <table className="w-full border-collapse text-left text-sm text-ink">
                    <thead>
                      <tr className="border-b border-line bg-surface-page">
                        <th className={th}>Fecha y hora</th>
                        <th className={th}>Insumo</th>
                        <th className={cn(th, "text-center")}>Tipo</th>
                        <th className={cn(th, "text-right")}>Cant. descontada</th>
                        <th className={th}>Motivo / plato</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredConsumption.map((item) => {
                        const isWaste = item.type === "WASTE";
                        return (
                          <tr key={item.id} className="border-b border-line last:border-0 hover:bg-surface-page">
                            <td className={cn(td, "whitespace-nowrap text-xs text-ink-secondary")}>
                              {formatDateTimeInTz(item.createdAt, timezone)}
                            </td>
                            <td className={cn(td, "font-bold")}>{item.ingredient.name}</td>
                            <td className={cn(td, "text-center")}>
                              <Badge tone={isWaste ? "danger" : "info"}>{isWaste ? "Merma" : "Venta"}</Badge>
                            </td>
                            <td className={cn(td, "whitespace-nowrap text-right font-bold")}>
                              -{item.quantity.toFixed(1)}{" "}
                              <span className="text-xs font-semibold text-ink-secondary">
                                {item.ingredient.unit.toLowerCase()}
                              </span>
                            </td>
                            <td className={cn(td, "text-xs text-ink-secondary")}>{item.reason || "-"}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </Card>
          )}
        </>
      )}

      {/* Modal explicativo de KPIs */}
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

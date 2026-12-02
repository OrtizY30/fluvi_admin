import type { BadgeTone } from "@/components/ui/fluvi";
import type { Ingredient } from "@/src/schemas";

export const UNIT_SHORT: Record<string, string> = {
  GRAMS: "g",
  KILOGRAMS: "kg",
  MILLILITERS: "ml",
  LITERS: "L",
  UNITS: "un",
};

export const UNIT_OPTIONS = [
  { value: "GRAMS", label: "Gramos (g)" },
  { value: "KILOGRAMS", label: "Kilogramos (kg)" },
  { value: "MILLILITERS", label: "Mililitros (ml)" },
  { value: "LITERS", label: "Litros (L)" },
  { value: "UNITS", label: "Unidades (un)" },
];

export const unitShort = (unit?: string | null) => (unit ? (UNIT_SHORT[unit] ?? unit.toLowerCase()) : "");

export const formatMoney = (value: number) =>
  `$${(Number.isFinite(value) ? value : 0).toLocaleString("es-CO", { maximumFractionDigits: 2 })}`;

export const formatQty = (value: number) =>
  Number.isInteger(value) ? value.toLocaleString("es-CO") : value.toLocaleString("es-CO", { maximumFractionDigits: 2 });

export type StockStatus = "out" | "low" | "ok";

export function getStockStatus(item: Pick<Ingredient, "stock" | "minStock">): StockStatus {
  if (item.stock <= 0) return "out";
  if (item.stock <= item.minStock) return "low";
  return "ok";
}

export const STOCK_STATUS_META: Record<StockStatus, { label: string; tone: BadgeTone; bar: string }> = {
  out: { label: "Agotado", tone: "danger", bar: "bg-danger" },
  low: { label: "Bajo stock", tone: "warning", bar: "bg-warning" },
  ok: { label: "Suficiente", tone: "success", bar: "bg-success" },
};

/** Días hasta el vencimiento (negativo si ya venció). null si no tiene fecha válida. */
export function daysUntil(dateInput?: string | null, now: Date = new Date()): number | null {
  if (!dateInput) return null;
  const date = new Date(dateInput);
  if (Number.isNaN(date.getTime())) return null;
  // Comparamos por día calendario (la fecha llega como medianoche UTC)
  const target = Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((target - today) / 86_400_000);
}

export function formatExpiration(dateInput: string): string {
  const date = new Date(dateInput);
  if (Number.isNaN(date.getTime())) return "-";
  return new Intl.DateTimeFormat("es-CO", { timeZone: "UTC", day: "numeric", month: "short", year: "numeric" }).format(date);
}

export type MovementLike = {
  id?: number;
  type: string;
  quantity: number;
  reason?: string | null;
  createdAt: string;
};

/** Tipo de movimiento de inventario (enum MovementType del backend). */
export function getMovementMeta(type: string): { label: string; tone: BadgeTone; sign: "+" | "-" } {
  switch (type) {
    case "SALE":
      return { label: "Venta", tone: "info", sign: "-" };
    case "WASTE":
      return { label: "Merma", tone: "danger", sign: "-" };
    case "INVENTORY_OUT":
      return { label: "Salida", tone: "warning", sign: "-" };
    case "ADJUSTMENT":
      return { label: "Devolución", tone: "neutral", sign: "+" };
    case "INVENTORY_IN":
    default:
      return { label: "Entrada", tone: "success", sign: "+" };
  }
}

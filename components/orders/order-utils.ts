import { Order, OrderItem, OrderItemModifier } from "@/src/schemas";

export const DEFAULT_BUSINESS_TIMEZONE = "America/Bogota";

export function getSafeTimezone(tz?: string | null): string {
  if (!tz || typeof tz !== "string" || !tz.trim()) {
    return DEFAULT_BUSINESS_TIMEZONE;
  }
  const candidate = tz.trim();
  try {
    new Intl.DateTimeFormat("en-CA", { timeZone: candidate }).format(
      new Date()
    );
    return candidate;
  } catch {
    return DEFAULT_BUSINESS_TIMEZONE;
  }
}

export function getDateKeyInTimezone(
  dateInput: string | Date,
  timeZone: string
): string {
  const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (Number.isNaN(date.getTime())) return "";

  const safeTz = getSafeTimezone(timeZone);
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: safeTz,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);

  const year = parts.find((p) => p.type === "year")?.value ?? "0000";
  const month = parts.find((p) => p.type === "month")?.value ?? "00";
  const day = parts.find((p) => p.type === "day")?.value ?? "00";
  return `${year}-${month}-${day}`;
}

export function getGroupDateLabel(
  dateKey: string,
  timeZone: string,
  referenceDate: Date = new Date()
): string {
  const safeTz = getSafeTimezone(timeZone);
  const todayKey = getDateKeyInTimezone(referenceDate, safeTz);

  if (dateKey === todayKey) return "Hoy";

  const [todayY, todayM, todayD] = todayKey.split("-").map(Number);
  if (
    Number.isFinite(todayY) &&
    Number.isFinite(todayM) &&
    Number.isFinite(todayD)
  ) {
    const yesterdayUtc = new Date(
      Date.UTC(todayY, todayM - 1, todayD - 1, 12, 0, 0)
    );
    const yesterdayKey = getDateKeyInTimezone(yesterdayUtc, "UTC");
    if (dateKey === yesterdayKey) return "Ayer";
  }

  try {
    const [y, m, d] = dateKey.split("-").map(Number);
    const noonUtc = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
    return new Intl.DateTimeFormat("es-CO", {
      timeZone: "UTC",
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(noonUtc);
  } catch {
    return dateKey;
  }
}

export function formatDateTimeInTimezone(
  dateInput: string | Date,
  timeZone: string
): string {
  const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (Number.isNaN(date.getTime())) return "";
  const safeTz = getSafeTimezone(timeZone);
  return new Intl.DateTimeFormat("es-CO", {
    timeZone: safeTz,
    dateStyle: "short",
    timeStyle: "short",
  }).format(date);
}

export function formatDateInTimezone(
  dateInput: string | Date,
  timeZone: string
): string {
  const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (Number.isNaN(date.getTime())) return "";
  const safeTz = getSafeTimezone(timeZone);
  return new Intl.DateTimeFormat("es-CO", {
    timeZone: safeTz,
    dateStyle: "short",
  }).format(date);
}

export function formatTimeInTimezone(
  dateInput: string | Date,
  timeZone: string
): string {
  const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (Number.isNaN(date.getTime())) return "";
  const safeTz = getSafeTimezone(timeZone);
  return new Intl.DateTimeFormat("es-CO", {
    timeZone: safeTz,
    timeStyle: "short",
  }).format(date);
}

export function getOrderItemProductName(item: OrderItem): string {
  const copied = item.productName?.trim();
  if (copied) return copied;
  const nested = item.product?.name?.trim();
  if (nested) return nested;
  if (item.productId != null) return `Producto #${item.productId}`;
  return "Producto eliminado";
}

export function getOrderItemVariantName(item: OrderItem): string | null {
  const copied = item.variantName?.trim();
  if (copied) return copied;
  const nested = item.variant?.name?.trim();
  if (nested) return nested;
  return null;
}

export function getOrderItemModifiers(
  item: OrderItem
): Array<{ name: string; price?: number }> {
  if (!Array.isArray(item.modifiers)) return [];
  const result: Array<{ name: string; price?: number }> = [];
  for (const mod of item.modifiers as OrderItemModifier[]) {
    if (!mod || typeof mod !== "object") continue;
    const name = mod.modifierName?.trim() || mod.modifier?.name?.trim();
    if (!name) continue;
    const price =
      typeof mod.modifierPrice === "number"
        ? mod.modifierPrice
        : typeof mod.modifier?.price === "number"
          ? mod.modifier.price
          : undefined;
    result.push({ name, price });
  }
  return result;
}

export function getOrderTicketLabel(
  order: Pick<Order, "id" | "ticketNumber">
): string {
  return order.ticketNumber
    ? `Ticket #${String(order.ticketNumber).padStart(2, "0")}`
    : `Pedido #${order.id}`;
}

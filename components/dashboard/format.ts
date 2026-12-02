// URLs del menú: viven en la configuración central (variables de entorno).
export { buildMenuUrl, menuHost } from "@/src/config/site";

import { formatCurrency } from "@/src/utils";

/** Normaliza el país del usuario ("Colombia", "México"…) a la clave de `formatCurrency`. */
export function normalizeCountry(country?: string | null): string {
  const normalized = (country ?? "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim();
  return normalized || "colombia";
}

export function formatMoney(value: number, country?: string | null): string {
  return formatCurrency(Number.isFinite(value) ? value : 0, normalizeCountry(country));
}

function trimNumber(n: number): string {
  return Number.isInteger(n) ? String(n) : n.toFixed(1).replace(/\.0$/, "");
}

/** Etiqueta corta para ejes: $100k, $1.2M. */
export function formatCompactMoney(value: number): string {
  const abs = Math.abs(value);
  if (abs >= 1_000_000) return `$${trimNumber(value / 1_000_000)}M`;
  if (abs >= 1_000) return `$${trimNumber(value / 1_000)}k`;
  return `$${trimNumber(value)}`;
}

/** Muestra la URL sin protocolo para que quepa en tarjetas. */
export function prettyUrl(url: string): string {
  return url.replace(/^https?:\/\//, "").replace(/\/$/, "");
}

export function formatTicket(ticketNumber?: number | null, id?: number): string {
  if (typeof ticketNumber === "number") return `#${String(ticketNumber).padStart(2, "0")}`;
  return typeof id === "number" ? `#${id}` : "#—";
}

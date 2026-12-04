/**
 * Configuración central del panel admin. TODO lo que dependa del entorno
 * (dominios, URLs, íconos, imágenes de redes, contacto de soporte) sale de aquí.
 *
 * Reglas:
 *  - Ningún componente escribe dominios/URLs a mano: importa desde este archivo.
 *  - Las variables NEXT_PUBLIC_* se incrustan al COMPILAR (`next build`); al cambiarlas
 *    hay que recompilar la imagen. Se leen con `process.env.NEXT_PUBLIC_X` literal
 *    para que Next pueda reemplazarlas.
 *  - Ver `.env.example` para la lista completa.
 */

const clean = (value: string | undefined): string =>
  (value ?? "").trim().replace(/\/+$/, "");
const digits = (value: string | undefined): string =>
  (value ?? "").replace(/\D/g, "");

/** Dominio raíz del entorno. Los menús viven en <tienda>.<ROOT_DOMAIN>. */
export const ROOT_DOMAIN =
  clean(process.env.NEXT_PUBLIC_ROOT_DOMAIN).replace(/^\./, "") || "demo.fluvi.shop";

/** URL pública de este panel (metadatos, enlaces absolutos). */
export const SITE_URL =
  clean(process.env.NEXT_PUBLIC_SITE_URL) || `https://admin.${ROOT_DOMAIN}`;

/** Sitio de la marca / landing. */
export const BRAND_URL =
  clean(process.env.NEXT_PUBLIC_BRAND_URL) || `https://${ROOT_DOMAIN}`;

/** Centro de ayuda público (fluvi.shop/ayuda). Los artículos viven en `${HELP_CENTER_URL}/<categoría>/<artículo>`. */
export const HELP_CENTER_URL = clean(process.env.NEXT_PUBLIC_HELP_URL) || `${BRAND_URL}/ayuda`;

/** API REST (incluye el sufijo /api). */
export const API_URL =
  clean(process.env.NEXT_PUBLIC_API_URL) || `https://api.${ROOT_DOMAIN}/api`;

/** Servidor de Socket.IO (por defecto, la API sin el sufijo /api). */
export const SOCKET_URL =
  clean(process.env.NEXT_PUBLIC_SOCKET_URL) || API_URL.replace(/\/api$/, "");

/** Plantilla de la URL del menú público; {{domain}} = slug de la tienda. */
export const MENU_URL_TEMPLATE =
  (process.env.NEXT_PUBLIC_MENU_URL ?? "").trim() ||
  `https://{{domain}}.${ROOT_DOMAIN}/menu`;

/** Términos y condiciones (enlace en el registro). Vacío = se muestra el texto sin enlace. */
export const TERMS_URL = (process.env.NEXT_PUBLIC_TERMS_URL ?? "").trim();

/** Marca */
export const BRAND_NAME = (process.env.NEXT_PUBLIC_BRAND_NAME ?? "").trim() || "Fluvi";
export const BRAND_ICON = (process.env.NEXT_PUBLIC_BRAND_ICON ?? "").trim() || "/brand/gota.svg";
export const OG_IMAGE = (process.env.NEXT_PUBLIC_OG_IMAGE ?? "").trim() || "/fluvi.png";

/** Soporte */
export const SUPPORT_WHATSAPP = digits(process.env.NEXT_PUBLIC_SUPPORT_WHATSAPP) || "573022670516";
export const SUPPORT_EMAIL = (process.env.NEXT_PUBLIC_SUPPORT_EMAIL ?? "").trim() || "info@fluvi.shop";

/** Enlace de WhatsApp al número de soporte con un mensaje prellenado. */
export function supportWhatsappLink(message: string): string {
  return `https://wa.me/${SUPPORT_WHATSAPP}?text=${encodeURIComponent(message)}`;
}

/** URL pública del menú de una tienda, p. ej. https://keyner.demo.fluvi.shop/menu */
export function buildMenuUrl(domain?: string | null): string {
  return MENU_URL_TEMPLATE.replace("{{domain}}", domain || "demo");
}

/** Dirección del menú para mostrar (sin protocolo ni /menu): keyner.demo.fluvi.shop */
export function menuHost(domain?: string | null): string {
  return buildMenuUrl(domain)
    .replace(/^https?:\/\//, "")
    .replace(/\/menu\/?$/, "")
    .replace(/\/$/, "");
}

/** URL absoluta dentro de este panel. */
export function siteUrl(path = ""): string {
  return `${SITE_URL}${path.startsWith("/") || path === "" ? path : `/${path}`}`;
}

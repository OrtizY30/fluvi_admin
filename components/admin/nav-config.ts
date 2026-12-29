import type { LucideIcon } from "lucide-react";
import {
  ConciergeBell,
  LayoutGrid,
  Package,
  Settings,
  ShoppingCart,
  TrendingUp,
} from "lucide-react";

/** Badge dinámico que puede mostrar un item (hoy solo el conteo de pedidos pendientes). */
export type NavBadge = "pendingOrders";

/** Módulos que dependen del plan: "operations" = pedidos en línea, inventario y finanzas. */
export type NavRequirement = "operations";

export type NavLeaf = {
  label: string;
  href: string;
  badge?: NavBadge;
  requires?: NavRequirement;
};

export type NavLink = {
  type: "link";
  id: string;
  label: string;
  href: string;
  icon: LucideIcon;
  badge?: NavBadge;
  requires?: NavRequirement;
};

export type NavGroup = {
  type: "group";
  id: string;
  label: string;
  icon: LucideIcon;
  /** Badge que se muestra en el padre cuando el grupo está cerrado. */
  badge?: NavBadge;
  requires?: NavRequirement;
  /** Nombre del grupo cuando el plan no incluye pedidos en línea. */
  labelWithoutOperations?: string;
  children: NavLeaf[];
};

export type NavEntry = NavLink | NavGroup;

export type NavSection = {
  title: string;
  entries: NavEntry[];
};

export const NAV_SECTIONS: NavSection[] = [
  {
    title: "General",
    entries: [{ type: "link", id: "inicio", label: "Inicio", href: "/admin", icon: LayoutGrid }],
  },
  {
    title: "Menú",
    entries: [
      {
        type: "group",
        id: "menu",
        label: "Menú",
        icon: ConciergeBell,
        children: [
          { label: "Productos y categorías", href: "/admin/productos" },
          { label: "Ofertas sugeridas", href: "/admin/ofertas", requires: "operations" },
          { label: "Apariencia del menú", href: "/admin/setting-theme" },
          { label: "Banner promocional", href: "/admin/banner" },
        ],
      },
    ],
  },
  {
    title: "Operación",
    entries: [
      {
        type: "group",
        id: "pedidos",
        label: "Pedidos",
        labelWithoutOperations: "Pedidos por WhatsApp",
        icon: ShoppingCart,
        badge: "pendingOrders",
        children: [
          { label: "Listado de pedidos", href: "/admin/lista-pedidos", badge: "pendingOrders", requires: "operations" },
          { label: "Mesas", href: "/admin/mesas", requires: "operations" },
          { label: "Métodos de pago", href: "/admin/pedidos" },
          { label: "Tiendas", href: "/admin/tiendas" },
        ],
      },
      {
        type: "group",
        id: "inventario",
        label: "Inventario",
        icon: Package,
        requires: "operations",
        children: [
          { label: "Control de insumos", href: "/admin/inventario" },
          { label: "Movimientos", href: "/admin/inventario/movimientos" },
        ],
      },
      { type: "link", id: "finanzas", label: "Finanzas", href: "/admin/finanzas", icon: TrendingUp, requires: "operations" },
    ],
  },
  {
    title: "Negocio",
    entries: [
      {
        type: "group",
        id: "configuracion",
        label: "Configuración",
        icon: Settings,
        children: [
          { label: "Información del negocio", href: "/admin/setting-business" },
          { label: "Código QR", href: "/admin/qr-code" },
          { label: "Cuenta y plan", href: "/admin/configuracion" },
          { label: "Iniciar sesión en un PC", href: "/admin/vincular" },
        ],
      },
    ],
  },
];

/**
 * Navegación según el plan. Sin pedidos en línea (pedidos por WhatsApp) se ocultan el listado
 * de pedidos, inventario y finanzas: esos módulos solo tienen datos cuando el pedido pasa por Fluvi.
 */
export function navSectionsFor(canOperate: boolean): NavSection[] {
  if (canOperate) return NAV_SECTIONS;
  return NAV_SECTIONS.map((section) => ({
    ...section,
    entries: section.entries
      .filter((entry) => entry.requires !== "operations")
      .map((entry): NavEntry =>
        entry.type === "group"
          ? {
              ...entry,
              label: entry.labelWithoutOperations ?? entry.label,
              badge: undefined,
              children: entry.children.filter((child) => child.requires !== "operations"),
            }
          : entry,
      )
      .filter((entry) => entry.type === "link" || entry.children.length > 0),
  })).filter((section) => section.entries.length > 0);
}

/** Rutas que solo existen con pedidos en línea (para el guard de las páginas). */
export const OPERATIONS_PATHS = ["/admin/lista-pedidos", "/admin/mesas", "/admin/ofertas", "/admin/inventario", "/admin/finanzas"];

/** Coincidencia exacta de ruta (evita que /admin/inventario marque Movimientos y viceversa). */
export function isPathActive(pathname: string, href: string): boolean {
  const clean = pathname.replace(/\/+$/, "") || "/";
  return clean === href;
}

/** Coincidencia por prefijo para rutas con subpáginas (p. ej. /admin/productos/123). */
export function isPathWithin(pathname: string, href: string): boolean {
  if (href === "/admin") return isPathActive(pathname, href);
  return pathname === href || pathname.startsWith(href + "/");
}

/** Devuelve la hoja activa de un grupo: exacta primero, luego la de prefijo más largo. */
export function activeLeafHref(pathname: string, children: NavLeaf[]): string | null {
  const exact = children.find((c) => isPathActive(pathname, c.href));
  if (exact) return exact.href;
  const within = children
    .filter((c) => isPathWithin(pathname, c.href))
    .sort((a, b) => b.href.length - a.href.length);
  return within[0]?.href ?? null;
}

export function groupForPath(pathname: string): string | null {
  for (const section of NAV_SECTIONS) {
    for (const entry of section.entries) {
      if (entry.type === "group" && activeLeafHref(pathname, entry.children)) return entry.id;
    }
  }
  return null;
}

export const PLAN_LABEL: Record<string, string> = {
  FREE: "Plan gratuito",
  BASIC: "Plan básico",
  PREMIUM: "Plan Premium",
};

export function getInitials(name?: string | null): string {
  if (!name) return "F";
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const letters = (parts[0]?.[0] ?? "") + (parts.length > 1 ? parts[parts.length - 1][0] : "");
  return (letters || "F").toUpperCase();
}

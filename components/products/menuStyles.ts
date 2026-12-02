/** Estilos compartidos de los menús contextuales (3 puntos) del módulo Menú. */
export const menuItemsCls =
  "z-[1400] min-w-48 rounded-md border border-line bg-surface-card p-1.5 shadow-overlay focus:outline-none [--anchor-gap:6px]";

export const menuItemCls =
  "flex w-full cursor-pointer items-center gap-2 rounded-sm px-3 py-2 text-left text-[13px] font-semibold text-ink data-[focus]:bg-surface-muted";

export const menuItemDangerCls =
  "flex w-full cursor-pointer items-center gap-2 rounded-sm px-3 py-2 text-left text-[13px] font-semibold text-danger data-[focus]:bg-danger-soft";

/** Botón cuadrado de ícono (3 puntos, editar…). */
export const iconBtnCls =
  "inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-sm text-ink-secondary transition-colors hover:bg-surface-muted hover:text-ink focus-visible:shadow-focus focus-visible:outline-none disabled:opacity-40";

export type ProductWithStock = { isStockEmpty?: boolean };

/**
 * "Agotado": el backend solo calcula `isStockEmpty` en el endpoint público.
 * TODO(diseño): requiere backend — exponer `isStockEmpty` en las categorías del admin.
 */
export function isProductStockEmpty(product: object) {
  return (product as ProductWithStock).isStockEmpty === true;
}

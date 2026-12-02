"use client";

import { ChevronDown, Pencil } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/components/ui/fluvi";

/**
 * Acordeón de grupo de opciones (Figma: "Acordeón" del sistema).
 * Card blanca rounded-md · título 14 Bold · meta 12 · contador cuadrado rojo · chevron.
 * Se usa para grupos de modificadores y para el grupo de variantes.
 */
export function OptionGroupCard({
  title,
  meta,
  count,
  expanded,
  onToggle,
  actions,
  children,
  footer,
}: {
  title: ReactNode;
  meta?: ReactNode;
  count: number;
  expanded: boolean;
  onToggle: () => void;
  actions?: ReactNode;
  children?: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <div className="overflow-hidden rounded-md border border-line bg-surface-card shadow-soft">
      <div className="flex items-center gap-2 px-3 py-2.5">
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={expanded}
          className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 text-left"
        >
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold text-ink">{title}</p>
            {meta && <p className="truncate text-xs text-ink-secondary">{meta}</p>}
          </div>
          <span className="flex size-6 shrink-0 items-center justify-center rounded-xs bg-brand-primary text-xs font-bold text-white">
            {count}
          </span>
          <ChevronDown
            className={cn("size-5 shrink-0 text-ink-secondary transition-transform", expanded && "rotate-180")}
            strokeWidth={2}
          />
        </button>
        {actions && <div className="flex shrink-0 items-center">{actions}</div>}
      </div>
      {expanded && (
        <div className="border-t border-line">
          {children}
          {footer && <div className="border-t border-line">{footer}</div>}
        </div>
      )}
    </div>
  );
}

/** Fila de opción dentro del acordeón: nombre · precio · editar · eliminar. */
export function OptionRow({
  name,
  price,
  editing,
  onEdit,
  deleteSlot,
  children,
}: {
  name: ReactNode;
  price?: ReactNode;
  editing: boolean;
  onEdit: () => void;
  deleteSlot?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className={cn("border-b border-line last:border-b-0", editing && "bg-surface-page")}>
      <div className="flex items-center gap-2 px-3 py-2">
        <p className="min-w-0 flex-1 truncate text-[13px] font-semibold text-ink">{name}</p>
        {price && <span className="shrink-0 text-[13px] font-bold text-ink-secondary">{price}</span>}
        <button
          type="button"
          onClick={onEdit}
          aria-label={editing ? "Cerrar edición" : "Editar opción"}
          aria-expanded={editing}
          className={cn(
            "inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-sm transition-colors hover:bg-surface-muted",
            editing ? "text-brand-primary" : "text-ink-secondary hover:text-ink",
          )}
        >
          <Pencil className="size-4" strokeWidth={2} />
        </button>
        {deleteSlot}
      </div>
      {editing && <div className="flex flex-col gap-3 px-3 pb-4 pt-1">{children}</div>}
    </div>
  );
}

/** Pie "+ Agregar opción" en rojo. */
export const addOptionBtnCls =
  "flex w-full cursor-pointer items-center gap-1.5 px-3 py-2.5 text-left text-[13px] font-bold text-brand-primary transition-colors hover:bg-brand-soft disabled:opacity-50";

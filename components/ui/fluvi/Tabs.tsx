"use client";
import type { ReactNode } from "react";
import { cn } from "./cn";

export type TabItem = { key: string; label: ReactNode; count?: number | string; icon?: ReactNode };

/** Pestañas subrayadas (Figma: pantallas Pedidos, Finanzas, Cuenta). */
export function Tabs({
  items,
  value,
  onChange,
  className,
}: {
  items: TabItem[];
  value: string;
  onChange: (key: string) => void;
  className?: string;
}) {
  return (
    <div role="tablist" className={cn("flex gap-5 overflow-x-auto md:gap-6 border-b border-line scrollbar-hide", className)}>
      {items.map((it) => {
        const active = it.key === value;
        return (
          <button
            key={it.key}
            role="tab"
            aria-selected={active}
            onClick={() => onChange(it.key)}
            className={cn(
              "-mb-px flex shrink-0 cursor-pointer items-center gap-1.5 border-b-2 px-0.5 py-2.5 text-sm transition-colors",
              active
                ? "border-brand-primary font-bold text-brand-primary"
                : "border-transparent font-semibold text-ink-secondary hover:text-ink",
            )}
          >
            {it.icon}
            {it.label}
            {it.count !== undefined && (
              <span
                className={cn(
                  "rounded-full px-1.5 text-xs font-bold",
                  active ? "bg-brand-primary text-white" : "bg-surface-muted text-ink-secondary",
                )}
              >
                {it.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

/** Filtros tipo pill (Productos, Inventario). Activo en tinta. */
export function FilterChips({
  items,
  value,
  onChange,
}: {
  items: TabItem[];
  value: string;
  onChange: (key: string) => void;
}) {
  return (
    <div className="-mx-3 flex gap-2 overflow-x-auto px-3 scrollbar-hide md:mx-0 md:flex-wrap md:px-0">
      {items.map((it) => {
        const active = it.key === value;
        return (
          <button
            key={it.key}
            onClick={() => onChange(it.key)}
            className={cn(
              "flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3 text-[13px] font-bold transition-colors",
              active ? "bg-ink text-white" : "border border-line bg-surface-card text-ink hover:bg-surface-muted",
            )}
          >
            {it.label}
            {it.count !== undefined && (
              <span
                className={cn(
                  "rounded-full px-1.5 text-xs",
                  active ? "bg-white/20 text-white" : "bg-surface-muted text-ink-secondary",
                )}
              >
                {it.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

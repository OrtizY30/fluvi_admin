"use client";
import { Drawer } from "@mui/material";
import { X } from "lucide-react";
import type { ReactNode } from "react";

/**
 * Formulario lateral (Figma: "Drawer/Formulario lateral").
 * 576px en desktop, 100% en mobile; encabezado fijo, contenido con scroll, pie fijo.
 * `anchor="right"` para crear/editar, `"left"` para gestionar listas (modificadores).
 */
export function SideDrawer({
  open,
  onClose,
  title,
  subtitle,
  headerActions,
  footer,
  anchor = "right",
  width = 576,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  subtitle?: ReactNode;
  headerActions?: ReactNode;
  footer?: ReactNode;
  anchor?: "left" | "right";
  width?: number;
  children: ReactNode;
}) {
  const radius = anchor === "right" ? "24px 0 0 24px" : "0 24px 24px 0";
  return (
    <Drawer
      open={open}
      onClose={onClose}
      anchor={anchor}
      slotProps={{
        paper: {
          sx: {
            width: { xs: "100vw", md: width },
            borderRadius: { xs: 0, md: radius },
            overflow: "hidden",
            background: "var(--color-surface-page)",
            boxShadow: "var(--shadow-overlay)",
          },
        },
        backdrop: { sx: { backgroundColor: "rgb(30 27 26 / 0.4)" } },
      }}
    >
      <div className="flex h-full flex-col">
        <header className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-line bg-surface-card pl-4 pr-2 md:h-[68px] md:px-6">
          <div className="min-w-0">
            <h2 className="truncate text-lg font-extrabold md:text-xl text-ink">{title}</h2>
            {subtitle && <p className="truncate text-xs text-ink-secondary">{subtitle}</p>}
          </div>
          <div className="flex items-center gap-2">
            {headerActions}
            <button
              onClick={onClose}
              aria-label="Cerrar"
              className="flex size-11 cursor-pointer md:size-9 items-center justify-center rounded-full bg-surface-muted text-ink hover:bg-line"
            >
              <X className="size-5" />
            </button>
          </div>
        </header>
        <div className="flex-1 overflow-y-auto overscroll-contain p-4 md:p-6">{children}</div>
        {footer && (
          <footer className="flex shrink-0 items-center gap-3 border-t border-line bg-surface-card px-4 pb-[max(12px,env(safe-area-inset-bottom))] pt-3 md:px-6 md:py-4">
            {footer}
          </footer>
        )}
      </div>
    </Drawer>
  );
}

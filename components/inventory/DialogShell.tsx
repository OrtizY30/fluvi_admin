"use client";

import { Dialog } from "@mui/material";
import { X } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/components/ui/fluvi";

const iconTones = {
  brand: "bg-brand-soft text-brand-primary",
  danger: "bg-danger-soft text-danger",
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-warning",
  neutral: "bg-surface-muted text-ink-secondary",
} as const;

/**
 * Diálogo centrado del sistema Fluvi (Figma: "Rechazar pedido", modales de inventario).
 * rounded-xl (24px) + shadow-overlay; encabezado con ícono opcional en círculo, cuerpo y pie.
 * Reutilizado por inventario, pedidos y tiendas.
 */
export default function DialogShell({
  open,
  onClose,
  title,
  description,
  icon,
  iconTone = "brand",
  footer,
  width = 460,
  disableClose,
  showCloseButton = true,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  iconTone?: keyof typeof iconTones;
  footer?: ReactNode;
  width?: number;
  disableClose?: boolean;
  showCloseButton?: boolean;
  children?: ReactNode;
}) {
  return (
    <Dialog
      open={open}
      onClose={disableClose ? undefined : onClose}
      fullWidth
      maxWidth={false}
      slotProps={{
        paper: {
          sx: {
            width: "100%",
            maxWidth: width,
            m: 2,
            borderRadius: "24px",
            boxShadow: "var(--shadow-overlay)",
            background: "var(--color-surface-card)",
          },
        },
        backdrop: { sx: { backgroundColor: "rgb(30 27 26 / 0.4)" } },
      }}
    >
      <div className="flex flex-col gap-4 p-4 md:gap-5 md:p-6">
        <header className="flex items-start gap-4">
          {icon && (
            <span
              className={cn(
                "flex size-11 shrink-0 items-center justify-center rounded-full",
                iconTones[iconTone],
              )}
            >
              {icon}
            </span>
          )}
          <div className="min-w-0 flex-1">
            <h2 className="text-lg font-extrabold leading-6 text-ink">{title}</h2>
            {description && <div className="mt-1 text-sm text-ink-secondary">{description}</div>}
          </div>
          {showCloseButton && (
            <button
              type="button"
              onClick={onClose}
              disabled={disableClose}
              aria-label="Cerrar"
              className="flex -mr-1 -mt-1 size-11 shrink-0 md:size-8 cursor-pointer items-center justify-center rounded-full text-ink-secondary hover:bg-surface-muted disabled:cursor-not-allowed disabled:opacity-50"
            >
              <X className="size-4" />
            </button>
          )}
        </header>
        {children}
        {footer && <footer className="flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">{footer}</footer>}
      </div>
    </Dialog>
  );
}

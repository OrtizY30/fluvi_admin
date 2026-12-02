import type { ReactNode } from "react";
import { cn } from "./cn";

export type BadgeTone = "info" | "warning" | "success" | "danger" | "neutral" | "brand" | "accent" | "ink";

const tones: Record<BadgeTone, { box: string; dot: string }> = {
  info: { box: "bg-info-soft text-info", dot: "bg-info" },
  warning: { box: "bg-warning-soft text-warning", dot: "bg-warning" },
  success: { box: "bg-success-soft text-success", dot: "bg-success" },
  danger: { box: "bg-danger-soft text-danger", dot: "bg-danger" },
  neutral: { box: "bg-surface-muted text-ink-secondary", dot: "bg-ink-secondary" },
  brand: { box: "bg-brand-soft text-brand-primary", dot: "bg-brand-primary" },
  accent: { box: "bg-brand-accent text-ink", dot: "bg-ink" },
  ink: { box: "bg-ink text-white", dot: "bg-white" },
};

/** Pill de estado (Figma: "Badge pedido"). El color nunca va solo: siempre con texto. */
export function Badge({
  tone = "neutral",
  dot = true,
  children,
  className,
}: {
  tone?: BadgeTone;
  dot?: boolean;
  children: ReactNode;
  className?: string;
}) {
  const t = tones[tone];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-bold",
        t.box,
        className,
      )}
    >
      {dot && <span className={cn("size-1.5 rounded-full", t.dot)} />}
      {children}
    </span>
  );
}

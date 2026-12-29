import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "./cn";

/** Card blanca con borde suave y radio lg (Figma: cards del admin). */
export function Card({
  title,
  description,
  actions,
  padded = true,
  className,
  children,
  ...rest
}: Omit<HTMLAttributes<HTMLDivElement>, "title"> & {
  title?: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  padded?: boolean;
}) {
  return (
    <section
      className={cn("rounded-lg border border-line bg-surface-card", padded && "p-3.5 md:p-5", className)}
      {...rest}
    >
      {(title || actions) && (
        <header className={cn("flex items-start justify-between gap-4", children ? "mb-3 md:mb-4" : "")}>
          <div className="min-w-0">
            {title && <h3 className="text-base font-bold leading-6 md:text-lg text-ink">{title}</h3>}
            {description && <p className="mt-0.5 text-xs text-ink-secondary">{description}</p>}
          </div>
          {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
        </header>
      )}
      {children}
    </section>
  );
}

/** Indicador (KPI) de dashboard/finanzas. */
export function StatCard({
  label,
  value,
  footer,
  tone = "default",
  className,
}: {
  label: ReactNode;
  value: ReactNode;
  footer?: ReactNode;
  tone?: "default" | "danger" | "warning";
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-1 rounded-lg border border-line bg-surface-card p-3 md:gap-1.5 md:p-5", className)}>
      <span className="text-xs font-semibold text-ink-secondary md:text-sm">{label}</span>
      <span
        className={cn(
          "text-xl font-extrabold leading-7 md:text-[28px] md:leading-9",
          tone === "danger" ? "text-danger" : tone === "warning" ? "text-warning" : "text-ink",
        )}
      >
        {value}
      </span>
      {footer && <div className="text-xs text-ink-secondary">{footer}</div>}
    </div>
  );
}

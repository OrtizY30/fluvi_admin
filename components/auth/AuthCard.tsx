import type { ReactNode } from "react";

/** Contenedor de las pantallas de autenticación: título, subtítulo y card blanca. */
export default function AuthCard({
  title,
  subtitle,
  children,
  footer,
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <div className="flex w-full flex-col gap-5">
      <div className="text-center lg:text-left">
        <h1 className="text-2xl font-extrabold text-ink md:text-[28px]">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-ink-secondary">{subtitle}</p>}
      </div>
      <section className="rounded-lg border border-line bg-surface-card p-6 shadow-card sm:p-7">{children}</section>
      {footer && <div className="text-center text-sm text-ink-secondary">{footer}</div>}
    </div>
  );
}

/** Aviso con tokens de estado (éxito, advertencia, error, info). */
export function AuthNotice({
  tone,
  children,
}: {
  tone: "success" | "warning" | "danger" | "info";
  children: ReactNode;
}) {
  const tones = {
    success: "bg-success-soft text-success",
    warning: "bg-warning-soft text-warning",
    danger: "bg-danger-soft text-danger",
    info: "bg-info-soft text-info",
  } as const;
  return (
    <div role="alert" className={`mb-4 rounded-md px-4 py-3 text-center text-sm font-semibold ${tones[tone]}`}>
      {children}
    </div>
  );
}

import Link from "next/link";
import type { ReactNode } from "react";

/**
 * Encabezado estándar de cada página del admin (Figma: página 06).
 * Migas → título H1 28px → subtítulo; acciones a la derecha.
 */
export function PageHeader({
  title,
  subtitle,
  breadcrumb,
  actions,
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  breadcrumb?: { label: string; href?: string };
  actions?: ReactNode;
}) {
  return (
    <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div className="min-w-0">
        {breadcrumb && (
          <nav className="mb-0.5 flex items-center gap-1.5 text-xs">
            {breadcrumb.href ? (
              <Link href={breadcrumb.href} className="text-ink-secondary hover:text-ink">
                {breadcrumb.label}
              </Link>
            ) : (
              <span className="text-ink-secondary">{breadcrumb.label}</span>
            )}
            <span className="text-ink-disabled">/</span>
            <span className="font-bold text-ink">{title}</span>
          </nav>
        )}
        <h1 className="text-2xl font-extrabold leading-9 text-ink md:text-[28px]">{title}</h1>
        {subtitle && <p className="mt-0.5 text-sm text-ink-secondary">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
    </header>
  );
}

/** Contenedor de página: padding 28×32 y separación 20px entre bloques. */
export function PageContainer({ children }: { children: ReactNode }) {
  return <div className="flex flex-col gap-5 px-4 py-6 md:px-8 md:py-7">{children}</div>;
}

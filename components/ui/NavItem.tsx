"use client";

import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/components/ui/fluvi";

/** Pill roja con número (contador de pedidos pendientes). */
export function NavCount({ count, className }: { count: number; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-primary px-1.5 text-[11px] font-bold leading-none text-white",
        className,
      )}
      aria-label={`${count} pendientes`}
    >
      {count > 99 ? "99+" : count}
    </span>
  );
}

type NavItemProps = {
  href: string;
  label: string;
  icon: LucideIcon;
  active?: boolean;
  count?: number | null;
  /** Modo sidebar colapsado: botón 44×44 solo con ícono y tooltip. */
  collapsed?: boolean;
  onNavigate?: () => void;
};

/** Item de navegación sin subopciones (Figma: sidebar "Propuesta A · Claro"). */
export default function NavItem({ href, label, icon: Icon, active, count, collapsed, onNavigate }: NavItemProps) {
  const hasCount = typeof count === "number" && count > 0;

  if (collapsed) {
    return (
      <Link
        href={href}
        title={label}
        aria-label={label}
        aria-current={active ? "page" : undefined}
        onClick={onNavigate}
        className={cn(
          "relative mx-auto flex size-11 items-center justify-center rounded-sm transition-colors focus-visible:shadow-focus focus-visible:outline-none",
          active ? "bg-brand-soft text-brand-primary" : "text-ink-secondary hover:bg-surface-muted",
        )}
      >
        <Icon className="size-5" strokeWidth={2} aria-hidden="true" />
        {hasCount && <span className="absolute right-2 top-2 size-2 rounded-full bg-brand-primary ring-2 ring-surface-card" />}
      </Link>
    );
  }

  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      onClick={onNavigate}
      className={cn(
        "flex h-10 w-full items-center gap-3 rounded-sm px-3 text-sm transition-colors focus-visible:shadow-focus focus-visible:outline-none",
        active ? "bg-brand-soft font-bold text-brand-primary" : "font-semibold text-ink-secondary hover:bg-surface-muted",
      )}
    >
      <Icon className="size-5 shrink-0" strokeWidth={2} aria-hidden="true" />
      <span className="flex-1 truncate">{label}</span>
      {hasCount && <NavCount count={count} />}
    </Link>
  );
}

"use client";

import Link from "next/link";
import { cn } from "@/components/ui/fluvi";
import { NavCount } from "./NavItem";

type NavSubItemProps = {
  href: string;
  label: string;
  active?: boolean;
  count?: number | null;
  onNavigate?: () => void;
};

/** Subopción de un grupo del sidebar: alineada con el texto del padre (padding-left 44), sin línea guía. */
export default function NavSubItem({ href, label, active, count, onNavigate }: NavSubItemProps) {
  const hasCount = typeof count === "number" && count > 0;
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      onClick={onNavigate}
      className={cn(
        "relative flex h-9 w-full items-center gap-2 rounded-sm pl-11 pr-3 text-[13px] transition-colors focus-visible:shadow-focus focus-visible:outline-none",
        active ? "bg-brand-soft font-bold text-brand-primary" : "font-normal text-ink-secondary hover:bg-surface-muted",
      )}
    >
      {active && (
        <span aria-hidden="true" className="absolute left-[23px] top-1/2 size-1.5 -translate-y-1/2 rounded-full bg-brand-primary" />
      )}
      <span className="flex-1 truncate">{label}</span>
      {hasCount && <NavCount count={count} />}
    </Link>
  );
}

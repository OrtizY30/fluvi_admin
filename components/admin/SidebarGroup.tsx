"use client";

import { useId } from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { cn } from "@/components/ui/fluvi";
import NavSubItem from "@/components/ui/NavSubItem";
import { NavCount } from "@/components/ui/NavItem";
import type { NavGroup } from "./nav-config";

type SidebarGroupProps = {
  group: NavGroup;
  open: boolean;
  onToggle: () => void;
  /** href de la subopción activa (null si la ruta actual no pertenece al grupo). */
  activeHref: string | null;
  pendingCount: number | null;
  collapsed?: boolean;
  onNavigate?: () => void;
};

/** Acordeón accesible del sidebar (reemplaza el Accordion de MUI). */
export default function SidebarGroup({
  group,
  open,
  onToggle,
  activeHref,
  pendingCount,
  collapsed,
  onNavigate,
}: SidebarGroupProps) {
  const panelId = useId();
  const Icon = group.icon;
  const isGroupActive = activeHref !== null;
  const groupCount = group.badge === "pendingOrders" ? pendingCount : null;
  const hasGroupCount = typeof groupCount === "number" && groupCount > 0;

  if (collapsed) {
    // Colapsado: solo ícono con tooltip; navega a la subopción activa o a la primera.
    return (
      <Link
        href={activeHref ?? group.children[0].href}
        title={group.label}
        aria-label={group.label}
        onClick={onNavigate}
        className={cn(
          "relative mx-auto flex size-11 items-center justify-center rounded-sm transition-colors focus-visible:shadow-focus focus-visible:outline-none",
          isGroupActive ? "bg-brand-soft text-brand-primary" : "text-ink-secondary hover:bg-surface-muted",
        )}
      >
        <Icon className="size-5" strokeWidth={2} aria-hidden="true" />
        {hasGroupCount && (
          <span className="absolute right-2 top-2 size-2 rounded-full bg-brand-primary ring-2 ring-surface-card" />
        )}
      </Link>
    );
  }

  return (
    <div>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={onToggle}
        className={cn(
          "flex h-10 w-full cursor-pointer items-center gap-3 rounded-sm px-3 text-left text-sm transition-colors hover:bg-surface-muted focus-visible:shadow-focus focus-visible:outline-none",
          isGroupActive ? "font-bold text-brand-primary" : "font-semibold text-ink-secondary",
        )}
      >
        <Icon className="size-5 shrink-0" strokeWidth={2} aria-hidden="true" />
        <span className="flex-1 truncate">{group.label}</span>
        {!open && hasGroupCount && <NavCount count={groupCount} />}
        <ChevronDown
          aria-hidden="true"
          strokeWidth={2}
          className={cn(
            "size-4 shrink-0 transition-transform duration-200",
            open && "rotate-180",
            isGroupActive ? "text-brand-primary" : "text-ink-disabled",
          )}
        />
      </button>

      <div
        id={panelId}
        role="region"
        aria-label={group.label}
        className={cn(
          "grid transition-[grid-template-rows,opacity] duration-200 ease-out",
          open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
        )}
        inert={!open}
      >
        <ul className="overflow-hidden">
          {group.children.map((child) => (
            <li key={child.href} className="pt-0.5">
              <NavSubItem
                href={child.href}
                label={child.label}
                active={activeHref === child.href}
                count={child.badge === "pendingOrders" ? pendingCount : null}
                onNavigate={onNavigate}
              />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

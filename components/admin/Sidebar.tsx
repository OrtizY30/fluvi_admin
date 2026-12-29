"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CircleHelp, PanelLeft } from "lucide-react";
import { Isotipo, Logotipo, cn } from "@/components/ui/fluvi";
import NotificationBell from "@/components/notifications/NotificationBell";
import BusinessCard from "./BusinessCard";
import SidebarNav from "./SidebarNav";
import UserMenu from "./UserMenu";

const COLLAPSED_KEY = "fluvi.admin.sidebarCollapsed";

function readCollapsed(): boolean {
  try {
    return window.localStorage.getItem(COLLAPSED_KEY) === "1";
  } catch {
    return false;
  }
}

function writeCollapsed(value: boolean) {
  try {
    window.localStorage.setItem(COLLAPSED_KEY, value ? "1" : "0");
  } catch {
    // Almacenamiento no disponible (modo privado, bloqueado): solo se pierde la preferencia.
  }
}

/** Tarjeta "¿Necesitas ayuda?" → Soporte. */
export function HelpCard({ collapsed = false, onNavigate }: { collapsed?: boolean; onNavigate?: () => void }) {
  if (collapsed) {
    return (
      <Link
        href="/admin/soporte"
        title="¿Necesitas ayuda? Soporte por WhatsApp"
        aria-label="Soporte por WhatsApp"
        onClick={onNavigate}
        className="mx-auto flex size-11 items-center justify-center rounded-sm text-brand-primary transition-colors hover:bg-surface-muted focus-visible:shadow-focus focus-visible:outline-none"
      >
        <CircleHelp className="size-5" strokeWidth={2} aria-hidden="true" />
      </Link>
    );
  }
  return (
    <Link
      href="/admin/soporte"
      onClick={onNavigate}
      className="flex items-center gap-3 rounded-md bg-surface-muted p-3 transition-colors hover:bg-brand-soft focus-visible:shadow-focus focus-visible:outline-none"
    >
      <CircleHelp className="size-5 shrink-0 text-brand-primary" strokeWidth={2} aria-hidden="true" />
      <span className="min-w-0">
        <span className="block text-[13px] font-bold text-ink">¿Necesitas ayuda?</span>
        <span className="block text-xs text-ink-secondary">Soporte por WhatsApp</span>
      </span>
    </Link>
  );
}

/** Sidebar del admin — "Propuesta A · Claro" (264px; colapsado 76px). Oculto en móvil. */
export default function Sidebar({
  initialIsOpen = true,
  canOperate = true,
}: {
  initialIsOpen?: boolean;
  canOperate?: boolean;
}) {
  const [collapsed, setCollapsed] = useState(false);

  // La preferencia se lee tras montar para no desajustar la hidratación.
  useEffect(() => {
    if (readCollapsed()) setCollapsed(true);
  }, []);

  const toggle = () => {
    setCollapsed((prev) => {
      writeCollapsed(!prev);
      return !prev;
    });
  };

  return (
    <aside
      aria-label="Barra lateral"
      className={cn(
        "hidden h-full shrink-0 flex-col border-r border-line bg-surface-card py-5 transition-[width] duration-200 ease-out md:flex",
        collapsed ? "w-[76px] px-4" : "w-[264px] px-4",
      )}
    >
      <div className={cn("flex items-center", collapsed ? "flex-col gap-3" : "justify-between pl-1")}>
        <Link href="/admin" aria-label="Fluvi · Inicio" className="rounded-sm focus-visible:shadow-focus focus-visible:outline-none">
          {collapsed ? <Isotipo className="h-8" /> : <Logotipo className="h-auto w-[110px]" />}
        </Link>
        {canOperate && <NotificationBell className={cn("size-8", !collapsed && "ml-auto mr-1")} />}
        <button
          type="button"
          onClick={toggle}
          aria-label={collapsed ? "Expandir barra lateral" : "Colapsar barra lateral"}
          aria-expanded={!collapsed}
          title={collapsed ? "Expandir" : "Colapsar"}
          className="flex size-8 cursor-pointer items-center justify-center rounded-sm border border-line text-ink-secondary transition-colors hover:bg-surface-muted focus-visible:shadow-focus focus-visible:outline-none"
        >
          <PanelLeft className="size-4" strokeWidth={2} aria-hidden="true" />
        </button>
      </div>

      <div className="mt-5">
        <BusinessCard initialIsOpen={initialIsOpen} collapsed={collapsed} />
      </div>

      <div className="custom-scroll -mx-2 mt-5 flex-1 overflow-y-auto overflow-x-hidden px-2">
        <SidebarNav collapsed={collapsed} canOperate={canOperate} />
      </div>

      <div className="mt-4 flex flex-col gap-4">
        <HelpCard collapsed={collapsed} />
        <div className={cn("border-t border-line pt-4", collapsed && "-mx-4 px-4")}>
          <UserMenu collapsed={collapsed} />
        </div>
      </div>
    </aside>
  );
}

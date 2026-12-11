"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Drawer } from "@mui/material";
import { ConciergeBell, LayoutGrid, Menu, Package, Palette, QrCode, ShoppingCart, X } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Logotipo, cn } from "@/components/ui/fluvi";
import BusinessCard from "./BusinessCard";
import SidebarNav from "./SidebarNav";
import UserMenu from "./UserMenu";
import { HelpCard } from "./Sidebar";
import { isPathWithin } from "./nav-config";
import { usePendingOrdersCount } from "./usePendingOrdersCount";

type Tab = { label: string; href: string; icon: LucideIcon; match: string[]; pending?: boolean; operations?: boolean };

const TABS: Tab[] = [
  { label: "Inicio", href: "/admin", icon: LayoutGrid, match: ["/admin"] },
  { label: "Pedidos", href: "/admin/lista-pedidos", icon: ShoppingCart, match: ["/admin/lista-pedidos"], pending: true, operations: true },
  { label: "Menú", href: "/admin/productos", icon: ConciergeBell, match: ["/admin/productos", "/admin/setting-theme", "/admin/banner"] },
  { label: "Inventario", href: "/admin/inventario", icon: Package, match: ["/admin/inventario"], operations: true },
];

/** Sin pedidos en línea: Inicio, Menú, Apariencia y QR. */
const TABS_WITHOUT_OPERATIONS: Tab[] = [
  TABS[0],
  { ...TABS[2], match: ["/admin/productos", "/admin/banner"] },
  { label: "Apariencia", href: "/admin/setting-theme", icon: Palette, match: ["/admin/setting-theme"] },
  { label: "QR", href: "/admin/qr-code", icon: QrCode, match: ["/admin/qr-code"] },
];

const tabClass =
  "flex h-full flex-1 cursor-pointer flex-col items-center justify-center gap-1 text-[11px] transition-colors focus-visible:bg-surface-muted focus-visible:outline-none";

/** Barra inferior móvil (<md) + hoja con la navegación completa ("Más"). */
export default function BottomBar({
  initialIsOpen = true,
  canOperate = true,
}: {
  initialIsOpen?: boolean;
  canOperate?: boolean;
}) {
  const pathname = usePathname() ?? "/admin";
  const pendingCount = usePendingOrdersCount();
  const [open, setOpen] = useState(false);

  // Cierra la hoja al cambiar de ruta (incluye enlaces del menú de usuario).
  const [prevPath, setPrevPath] = useState(pathname);
  if (prevPath !== pathname) {
    setPrevPath(pathname);
    setOpen(false);
  }

  const close = () => setOpen(false);

  return (
    <>
      <nav
        aria-label="Navegación móvil"
        className="fixed bottom-0 left-0 z-40 flex h-16 w-full items-stretch border-t border-line bg-surface-card pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        {(canOperate ? TABS : TABS_WITHOUT_OPERATIONS).map((tab) => {
          const active = tab.match.some((href) => isPathWithin(pathname, href));
          const Icon = tab.icon;
          const showDot = tab.pending && typeof pendingCount === "number" && pendingCount > 0;
          return (
            <Link
              key={tab.href}
              href={tab.href}
              aria-current={active ? "page" : undefined}
              className={cn(tabClass, active ? "font-bold text-brand-primary" : "font-semibold text-ink-secondary")}
            >
              <span className="relative">
                <Icon className="size-5" strokeWidth={2} aria-hidden="true" />
                {showDot && (
                  <span className="absolute -right-1 -top-1 size-2 rounded-full bg-brand-primary ring-2 ring-surface-card" />
                )}
              </span>
              {tab.label}
            </Link>
          );
        })}
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-haspopup="dialog"
          aria-expanded={open}
          className={cn(tabClass, open ? "font-bold text-brand-primary" : "font-semibold text-ink-secondary")}
        >
          <Menu className="size-5" strokeWidth={2} aria-hidden="true" />
          Más
        </button>
      </nav>

      <Drawer
        open={open}
        onClose={close}
        anchor="right"
        slotProps={{
          paper: {
            sx: {
              width: "min(320px, 88vw)",
              borderRadius: "24px 0 0 24px",
              background: "var(--color-surface-card)",
              boxShadow: "var(--shadow-overlay)",
            },
          },
          backdrop: { sx: { backgroundColor: "rgb(30 27 26 / 0.4)" } },
        }}
      >
        <div className="flex h-full flex-col px-4 py-5">
          <div className="flex items-center justify-between pl-1">
            <Logotipo className="h-auto w-[100px]" />
            <button
              type="button"
              onClick={close}
              aria-label="Cerrar navegación"
              className="flex size-9 cursor-pointer items-center justify-center rounded-full bg-surface-muted text-ink hover:bg-line"
            >
              <X className="size-5" aria-hidden="true" />
            </button>
          </div>
          <div className="mt-5">
            <BusinessCard initialIsOpen={initialIsOpen} />
          </div>
          <div className="custom-scroll -mx-2 mt-5 flex-1 overflow-y-auto px-2">
            <SidebarNav onNavigate={close} canOperate={canOperate} />
          </div>
          <div className="mt-4 flex flex-col gap-4">
            <HelpCard onNavigate={close} />
            <div className="border-t border-line pt-4">
              <UserMenu />
            </div>
          </div>
        </div>
      </Drawer>
    </>
  );
}

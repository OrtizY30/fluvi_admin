"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { Drawer } from "@mui/material";
import { Menu, X } from "lucide-react";
import { Logotipo } from "@/components/ui/fluvi";
import BusinessCard from "./BusinessCard";
import SidebarNav from "./SidebarNav";
import UserMenu from "./UserMenu";
import { HelpCard } from "./Sidebar";
import { usePendingOrdersCount } from "./usePendingOrdersCount";

/**
 * Navegación móvil (<md): botón en la barra superior + hoja lateral. Reemplaza la barra inferior,
 * que en Safari de iPhone se sumaba a la barra del navegador y quitaba demasiado alto.
 */
export default function MobileMenu({
  initialIsOpen,
  canOperate,
}: {
  initialIsOpen: boolean;
  canOperate: boolean;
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
  const pending = canOperate ? (pendingCount ?? 0) : 0;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={pending > 0 ? `Abrir menú, ${pending} pedidos pendientes` : "Abrir menú"}
        className="relative -ml-2 flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-md text-ink active:bg-surface-muted focus-visible:shadow-focus focus-visible:outline-none"
      >
        <Menu className="size-6" aria-hidden="true" />
        {pending > 0 && (
          <span className="absolute right-0.5 top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-brand-primary px-1 text-[11px] font-extrabold leading-none text-white ring-2 ring-surface-card">
            {pending > 99 ? "99+" : pending}
          </span>
        )}
      </button>

      <Drawer
        open={open}
        onClose={close}
        anchor="left"
        slotProps={{
          paper: {
            sx: {
              width: "min(320px, 88vw)",
              borderRadius: "0 24px 24px 0",
              background: "var(--color-surface-card)",
              boxShadow: "var(--shadow-overlay)",
            },
          },
          backdrop: { sx: { backgroundColor: "rgb(30 27 26 / 0.4)" } },
        }}
      >
        <div className="flex h-full flex-col px-4 pb-[max(16px,env(safe-area-inset-bottom))] pt-3">
          <div className="flex items-center justify-between pl-1">
            <Logotipo className="h-auto w-[92px]" />
            <button
              type="button"
              onClick={close}
              aria-label="Cerrar menú"
              className="flex size-11 cursor-pointer items-center justify-center rounded-full bg-surface-muted text-ink"
            >
              <X className="size-5" aria-hidden="true" />
            </button>
          </div>
          <div className="mt-3">
            <BusinessCard initialIsOpen={initialIsOpen} />
          </div>
          <div className="custom-scroll -mx-2 mt-3 flex-1 overflow-y-auto px-2">
            <SidebarNav onNavigate={close} canOperate={canOperate} />
          </div>
          <div className="mt-3 flex flex-col gap-3">
            <HelpCard onNavigate={close} />
            <div className="border-t border-line pt-3">
              <UserMenu />
            </div>
          </div>
        </div>
      </Drawer>
    </>
  );
}

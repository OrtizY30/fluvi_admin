"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CircleHelp } from "lucide-react";
import { Logotipo } from "@/components/ui/fluvi";
import { useHelpPanel } from "@/src/lib/help";
import NotificationBell from "@/components/notifications/NotificationBell";
import MobileMenu from "./MobileMenu";
import StoreStatusToggle from "./StoreStatusToggle";

/** Barra superior móvil (<md): menú, logotipo, estado de la tienda y ayuda. En desktop lo cubre el sidebar. */
export default function Header({
  initialIsOpen,
  canOperate,
}: {
  initialIsOpen: boolean;
  canOperate: boolean;
}) {
  const pathname = usePathname();
  const openHelp = useHelpPanel((s) => s.openHelp);
  // Inicio (/admin) ya muestra el StoreStatusToggle en su encabezado: no duplicarlo aquí.
  const showToggle = pathname !== "/admin";

  return (
    <header className="flex h-13 shrink-0 items-center gap-1 border-b border-line bg-surface-card pl-4 pr-2 md:hidden">
      <MobileMenu initialIsOpen={initialIsOpen} canOperate={canOperate} />
      <Link href="/admin" aria-label="Fluvi · Inicio" className="shrink-0">
        <Logotipo className="h-auto w-[72px]" />
      </Link>
      <div className="ml-auto flex items-center">
        {showToggle && <StoreStatusToggle initialIsOpen={initialIsOpen} compact />}
        {canOperate && <NotificationBell className="size-11" />}
        <button
          type="button"
          onClick={() => openHelp()}
          aria-label="Ayuda: guías de esta pantalla"
          className="flex size-11 cursor-pointer items-center justify-center rounded-md text-ink-secondary active:bg-surface-muted focus-visible:shadow-focus focus-visible:outline-none"
        >
          <CircleHelp className="size-5" aria-hidden="true" />
        </button>
      </div>
    </header>
  );
}

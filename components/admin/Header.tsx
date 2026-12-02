"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logotipo } from "@/components/ui/fluvi";
import StoreStatusToggle from "./StoreStatusToggle";

/** Barra superior móvil (<md): logotipo rojo + estado de la tienda. En desktop lo cubre el sidebar. */
export default function Header({ initialIsOpen }: { initialIsOpen: boolean }) {
  const pathname = usePathname();
  // Inicio (/admin) ya muestra el StoreStatusToggle en su encabezado: no duplicarlo aquí.
  const showToggle = pathname !== "/admin";

  return (
    <header className="flex min-h-14 shrink-0 items-center justify-between gap-3 border-b border-line bg-surface-card px-4 py-2 md:hidden">
      <Link href="/admin" aria-label="Fluvi · Inicio" className="shrink-0">
        <Logotipo className="h-auto w-[84px]" />
      </Link>
      {showToggle && <StoreStatusToggle initialIsOpen={initialIsOpen} />}
    </header>
  );
}

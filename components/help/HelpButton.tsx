"use client";

import { CircleHelp } from "lucide-react";
import { useHelpPanel } from "@/src/lib/help";

/** Botón «Ayuda»: abre las guías de la pantalla actual. Flota abajo a la derecha (encima de la barra móvil). */
export default function HelpButton() {
  const openHelp = useHelpPanel((s) => s.openHelp);
  return (
    <button
      type="button"
      onClick={() => openHelp()}
      aria-label="Ayuda: guías de esta pantalla"
      className="fixed bottom-20 right-4 z-30 inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border border-line bg-surface-card px-4 text-[13px] font-bold text-ink shadow-card transition-colors hover:border-brand-primary hover:text-brand-primary md:bottom-6 md:right-6"
    >
      <CircleHelp className="size-4 text-brand-primary" aria-hidden="true" />
      Ayuda
    </button>
  );
}

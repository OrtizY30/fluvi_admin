"use client";

import { useEffect, useState } from "react";
import { ExternalLink, MapPin } from "lucide-react";
import StoreStatusToggle from "@/components/admin/StoreStatusToggle";

function greetingFor(hour: number): string {
  if (hour >= 5 && hour < 12) return "Buenos días";
  if (hour >= 12 && hour < 19) return "Buenas tardes";
  return "Buenas noches";
}

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

type DashboardHeaderProps = {
  name: string;
  branchLabel?: string | null;
  menuUrl: string;
  initialIsOpen: boolean;
};

export default function DashboardHeader({ name, branchLabel, menuUrl, initialIsOpen }: DashboardHeaderProps) {
  // Hora y fecha del navegador: se calculan tras montar para evitar desajustes de hidratación.
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(id);
  }, []);

  const greeting = now ? greetingFor(now.getHours()) : "Hola";
  const longDate = now
    ? capitalize(
        new Intl.DateTimeFormat("es-ES", {
          weekday: "long",
          day: "numeric",
          month: "long",
          year: "numeric",
        }).format(now),
      )
    : null;

  return (
    <header className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
      <div className="min-w-0">
        <h1 className="text-xl font-extrabold leading-7 text-ink md:text-[28px] md:leading-9">
          {greeting}, {name}
        </h1>
        <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-sm text-ink-secondary">
          <span className="min-h-5">{longDate ?? " "}</span>
          {branchLabel && (
            <>
              <span aria-hidden="true" className="text-ink-disabled">
                ·
              </span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="size-3.5" aria-hidden="true" />
                {branchLabel}
              </span>
            </>
          )}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <StoreStatusToggle initialIsOpen={initialIsOpen} />
        {/* TODO(diseño): requiere backend — botón de notificaciones; hoy no existe un feed de notificaciones. */}
        <a
          href={menuUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-11 items-center justify-center gap-2 rounded-md border border-line-strong bg-surface-card px-4 text-sm font-bold text-ink transition-colors hover:bg-surface-muted focus-visible:shadow-focus focus-visible:outline-none"
        >
          <ExternalLink className="size-4" aria-hidden="true" />
          Ver mi menú
        </a>
      </div>
    </header>
  );
}

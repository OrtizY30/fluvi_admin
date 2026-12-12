"use client";
import { useUserStore } from "@/store/useUserStore";
import { ExternalLink, RefreshCcw } from "lucide-react";
import React, { useEffect, useRef } from "react";
import { cn } from "./fluvi";
import { buildMenuUrl } from "@/src/config/site";

/** URL pública del menú del negocio (plantilla NEXT_PUBLIC_MENU_URL, ver src/config/site.ts). */
export function useMenuUrl() {
  const user = useUserStore((state) => state.user);
  return {
    url: buildMenuUrl(user?.domain),
    ready: Boolean(user?.domain),
  };
}

/**
 * Simulador de teléfono con el menú público (iframe).
 * `refreshKey`: cada vez que cambia, recarga el iframe (p. ej. tras guardar el tema).
 */
export default function ContainerPhone({
  className,
  showActions = true,
  refreshKey,
  vista,
}: {
  className?: string;
  showActions?: boolean;
  refreshKey?: number;
  /** "carta" abre la carta estilo PDF (?vista=carta); "menu" fuerza el menú normal. */
  vista?: "menu" | "carta";
}) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const { url: baseUrl, ready } = useMenuUrl();
  const domainUrl = vista ? `${baseUrl}${baseUrl.includes("?") ? "&" : "?"}vista=${vista}` : baseUrl;

  const handleRefresh = () => {
    if (iframeRef.current) {
      iframeRef.current.src = iframeRef.current.src; // 🔄 recarga el iframe
    }
  };

  useEffect(() => {
    if (refreshKey && iframeRef.current) {
      iframeRef.current.src = iframeRef.current.src;
    }
  }, [refreshKey]);

  return (
    <div className={cn("flex flex-col items-center gap-4", className)}>
      {/* Simulador de celular */}
      <div
        className="relative overflow-hidden rounded-[36px] border-[7px] border-ink bg-ink shadow-card"
        style={{ width: "280px", height: "550px" }}
      >
        {/* Vista del subdominio dentro del teléfono */}
        <div
          className="absolute left-0 top-0 flex origin-top-left items-center justify-center overflow-hidden bg-surface-card scrollbar-hide"
          style={{
            transform: "scale(0.68)",
            width: "390px",
            height: "790px",
          }}
        >
          {ready ? (
            <iframe
              title="Vista previa del menú"
              className="scrollbar-hide"
              ref={iframeRef}
              src={domainUrl}
              width="100%"
              height="100%"
              style={{ border: "none" }}
            ></iframe>
          ) : (
            <span className="text-lg text-ink-secondary">Cargando vista previa…</span>
          )}
        </div>
      </div>

      {showActions && (
        <div className="flex w-full max-w-[280px] gap-2">
          <button
            type="button"
            onClick={handleRefresh}
            className="flex h-9 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-md border border-line-strong bg-surface-card text-[13px] font-bold text-ink transition-colors hover:bg-surface-muted"
          >
            <RefreshCcw className="size-4" strokeWidth={2} />
            Refrescar
          </button>
          <a
            href={domainUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-9 flex-1 items-center justify-center gap-1.5 rounded-md border border-line-strong bg-surface-card text-[13px] font-bold text-ink transition-colors hover:bg-surface-muted"
          >
            <ExternalLink className="size-4" strokeWidth={2} />
            Visitar menú
          </a>
        </div>
      )}
    </div>
  );
}

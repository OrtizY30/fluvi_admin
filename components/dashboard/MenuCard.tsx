"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import QRCode from "react-qr-code";
import { Check, Copy, Download } from "lucide-react";
import { prettyUrl } from "./format";

/** Card roja "Tu menú": QR mini, enlace público con copiar y acceso a descargar QR. */
export default function MenuCard({ menuUrl }: { menuUrl: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(menuUrl);
      setCopied(true);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section className="flex h-full flex-col gap-4 rounded-lg bg-brand-primary p-5 text-white shadow-card">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h3 className="text-lg font-bold leading-6">Tu menú</h3>
          <p className="mt-0.5 text-xs text-white/80">Compártelo con tus clientes o imprime tu código QR.</p>
          {/* TODO(diseño): requiere backend — "visitas hoy" del menú no existe en la API. */}
        </div>
        <div className="shrink-0 rounded-sm bg-white p-1.5">
          <QRCode value={menuUrl} size={64} title="Código QR de tu menú" />
        </div>
      </div>

      <div className="flex items-center gap-2 rounded-md bg-white/15 py-1.5 pl-3 pr-1.5">
        <a
          href={menuUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="min-w-0 flex-1 truncate text-sm font-semibold hover:underline"
        >
          {prettyUrl(menuUrl)}
        </a>
        <button
          type="button"
          onClick={copy}
          aria-label={copied ? "Enlace copiado" : "Copiar enlace del menú"}
          className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-sm bg-white text-brand-primary transition-colors hover:bg-brand-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          {copied ? <Check className="size-4" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
        </button>
      </div>
      <span aria-live="polite" className="sr-only">
        {copied ? "Enlace copiado" : ""}
      </span>

      <Link
        href="/admin/qr-code"
        className="mt-auto inline-flex h-11 items-center justify-center gap-2 rounded-md bg-white px-4 text-sm font-bold text-brand-primary transition-colors hover:bg-brand-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
      >
        <Download className="size-4" aria-hidden="true" />
        Descargar QR
      </Link>
    </section>
  );
}

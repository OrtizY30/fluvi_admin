"use client";

import { toPng } from "html-to-image";
import React, { useEffect, useRef, useState } from "react";
import { toast } from "@/src/lib/toast";
import { Bike, Download, ExternalLink, Utensils } from "lucide-react";
import { FluviToast } from "../ui/FluviToast";
import QrPanel from "./QrPanel";
import { useUserStore } from "@/store/useUserStore";
import QrShare, { QrLinkField } from "./QrShare";
import QrTheme from "./QrTheme";
import { Button, Card, Logotipo, PageHeader } from "@/components/ui/fluvi";
import { buildMenuUrl } from "@/components/dashboard/format";

/** true si el color es oscuro (para elegir texto/logotipo claro u oscuro sobre él). */
function isDark(hex: string) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return false;
  const n = parseInt(m[1], 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return 0.299 * r + 0.587 * g + 0.114 * b < 150;
}

type QrMode = "delivery" | "local";

const MODES: Record<QrMode, { label: string; help: string; caption: string; file: string }> = {
  delivery: {
    label: "Para pedidos y domicilios",
    help: "Tus clientes ven el menú y hacen su pedido desde el celular. Úsalo en redes, empaques y volantes.",
    caption: "Escanea y pide desde tu celular",
    file: "qr-pedidos.png",
  },
  local: {
    label: "Para las mesas (solo carta)",
    help: "Solo muestra la carta, sin carrito ni pedidos. Ideal para las mesas: el cliente mira y le pide al mesero.",
    caption: "Escanea para ver nuestra carta",
    file: "qr-mesas.png",
  },
};

/** Enlace del menú según el modo: el de mesas lleva ?modo=local. */
const menuUrlFor = (domain: string, mode: QrMode) => {
  const base = buildMenuUrl(domain);
  if (mode === "delivery" || !base) return base;
  return `${base}${base.includes("?") ? "&" : "?"}modo=local`;
};

export default function QrContent() {
  const user = useUserStore((state) => state.user);
  const qrRef = useRef<HTMLDivElement>(null);
  const [qrUrl, setQrUrl] = useState("");
  const [backgroundColor, setBackgroundColor] = useState("#FFFFFF");
  const [codeColor, setCodeColor] = useState("#1E1B1A");
  const [mode, setMode] = useState<QrMode>("delivery");
  const [caption, setCaption] = useState(MODES.delivery.caption);

  useEffect(() => {
    if (user?.domain) {
      setQrUrl(menuUrlFor(user.domain, mode));
    }
  }, [user, mode]);

  const changeMode = (next: QrMode) => {
    // Si el texto era el sugerido, se cambia por el del otro modo; si lo personalizó, se respeta.
    if (caption === MODES[mode].caption) setCaption(MODES[next].caption);
    setMode(next);
  };

  const downloadImage = () => {
    if (qrRef.current === null) return;

    toPng(qrRef.current, { cacheBust: true, pixelRatio: 3 })
      .then((dataUrl) => {
        const link = document.createElement("a");
        link.download = MODES[mode].file;
        link.href = dataUrl;
        link.click();
      })
      .catch(() => {
        toast.error(<FluviToast type="error" msg="Error al descargar el QR" />);
      });
  };

  const dark = isDark(backgroundColor);

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        breadcrumb={{ label: "Configuración" }}
        title="Código QR"
        subtitle="Imprímelo en tus mesas, empaques y redes para que tus clientes vean tu menú."
        actions={
          qrUrl ? (
            <a
              href={qrUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-9 items-center gap-1.5 rounded-md border border-line-strong bg-surface-card px-3 text-[13px] font-bold text-ink hover:bg-surface-muted"
            >
              <ExternalLink className="size-4" /> Ver mi menú
            </a>
          ) : null
        }
      />

      <Card title="¿Dónde lo vas a usar?">
        <div className="flex flex-col gap-3">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2" role="radiogroup" aria-label="Tipo de QR">
            {(Object.keys(MODES) as QrMode[]).map((key) => {
              const Icon = key === "local" ? Utensils : Bike;
              const active = mode === key;
              return (
                <button
                  key={key}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => changeMode(key)}
                  className={`flex cursor-pointer items-center gap-3 rounded-md border px-4 py-3 text-left transition-colors ${
                    active
                      ? "border-brand-primary bg-brand-soft text-ink"
                      : "border-line-strong bg-surface-card text-ink-secondary hover:bg-surface-muted"
                  }`}
                >
                  <Icon className={`size-5 shrink-0 ${active ? "text-brand-primary" : ""}`} />
                  <span className="text-sm font-bold">{MODES[key].label}</span>
                </button>
              );
            })}
          </div>
          <p className="text-xs text-ink-secondary">{MODES[mode].help}</p>
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <QrTheme
            backgroundColor={backgroundColor}
            setBackgroundColor={setBackgroundColor}
            codeColor={codeColor}
            setCodeColor={setCodeColor}
            caption={caption}
            setCaption={setCaption}
          />
        </div>

        <Card title="Vista previa" className="lg:col-span-2">
          <div className="flex flex-col items-center gap-4">
            {/* Área que se exporta como PNG */}
            <div
              ref={qrRef}
              className="flex w-full max-w-72 flex-col items-center gap-3 rounded-lg border border-line px-6 py-6"
              style={{ backgroundColor }}
            >
              <QrPanel value={qrUrl} fgColor={codeColor} bgColor={backgroundColor} />
              {caption && (
                <p className="text-center text-sm font-bold" style={{ color: dark ? "#FFFFFF" : "#1E1B1A" }}>
                  {caption}
                </p>
              )}
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] font-semibold" style={{ color: dark ? "#FFFFFF" : "#6B6461" }}>
                  Hecho con
                </span>
                <Logotipo variant={dark ? "blanco" : "rojo"} className="h-4" />
              </div>
            </div>

            <div className="flex w-full flex-col gap-2.5">
              <QrLinkField qrUrl={qrUrl} />
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <QrShare qrUrl={qrUrl} />
                <Button onClick={downloadImage} icon={<Download className="size-4" />} fullWidth>
                  Descargar PNG
                </Button>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}

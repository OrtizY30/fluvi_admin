"use client";

import { toPng } from "html-to-image";
import React, { useEffect, useRef, useState } from "react";
import { toast } from "@/src/lib/toast";
import { Download, ExternalLink } from "lucide-react";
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

export default function QrContent() {
  const user = useUserStore((state) => state.user);
  const qrRef = useRef<HTMLDivElement>(null);
  const [qrUrl, setQrUrl] = useState("");
  const [backgroundColor, setBackgroundColor] = useState("#FFFFFF");
  const [codeColor, setCodeColor] = useState("#1E1B1A");
  const [caption, setCaption] = useState("Escanea y pide desde tu celular");

  useEffect(() => {
    if (user?.domain) {
      setQrUrl(buildMenuUrl(user.domain));
    }
  }, [user]);

  const downloadImage = () => {
    if (qrRef.current === null) return;

    toPng(qrRef.current, { cacheBust: true, pixelRatio: 3 })
      .then((dataUrl) => {
        const link = document.createElement("a");
        link.download = "qr-fluvi.png";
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

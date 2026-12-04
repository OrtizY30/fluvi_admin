"use client";

import { toast } from "@/src/lib/toast";
import { Copy, Link2 } from "lucide-react";
import { PiWhatsappLogo } from "react-icons/pi";
import { FluviToast } from "../ui/FluviToast";
import { Button } from "@/components/ui/fluvi";

/** Enlace del menú con botón de copiar. */
export function QrLinkField({ qrUrl }: { qrUrl: string }) {
  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(qrUrl);
      toast.success(<FluviToast type="success" msg={"Enlace copiado"} />);
    } catch {
      toast.error(<FluviToast type="error" msg={"Error al copiar el enlace"} />);
    }
  };

  return (
    <div className="flex h-11 w-full items-center gap-2 rounded-sm border border-line-strong bg-surface-page pl-3 pr-1">
      <Link2 className="size-4 shrink-0 text-ink-disabled" />
      <a
        href={qrUrl}
        target="_blank"
        rel="noreferrer"
        className="min-w-0 flex-1 truncate text-sm font-semibold text-ink hover:underline"
      >
        {qrUrl.replace(/^https?:\/\//, "")}
      </a>
      <button
        type="button"
        onClick={handleCopyLink}
        aria-label="Copiar enlace"
        title="Copiar enlace"
        className="inline-flex size-9 cursor-pointer items-center justify-center rounded-sm text-ink-secondary hover:bg-surface-muted hover:text-ink"
      >
        <Copy className="size-4" />
      </button>
    </div>
  );
}

/** Comparte el enlace del menú por WhatsApp. */
export default function QrShare({ qrUrl }: { qrUrl: string }) {
  const handleShareWhatsApp = () => {
    const message = encodeURIComponent(`¡Mira nuestro menú digital! ${qrUrl}`);
    window.open(`https://wa.me/?text=${message}`, "_blank");
  };

  return (
    <Button variant="secondary" onClick={handleShareWhatsApp} icon={<PiWhatsappLogo className="size-4" />} fullWidth>
      Compartir por WhatsApp
    </Button>
  );
}

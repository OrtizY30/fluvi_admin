"use client";

import { Check, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/fluvi";

/** Pedir el comprobante por WhatsApp (abre el chat con el mensaje escrito) o marcar como pagado. */
export default function ProofActions({
  url,
  requested,
  disabled,
  onRequested,
  onPaid,
}: {
  url: string | null;
  requested: boolean;
  disabled?: boolean;
  onRequested: () => void;
  onPaid: () => void;
}) {
  return (
    <div className="grid grid-cols-2 gap-2">
      {url ? (
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          onClick={onRequested}
          className="inline-flex h-11 items-center justify-center gap-1.5 rounded-md bg-success-soft px-2 text-[13px] font-bold text-success focus-visible:shadow-focus focus-visible:outline-none"
        >
          <MessageCircle className="size-4 shrink-0" aria-hidden="true" />
          {requested ? "Pedir otra vez" : "Pedir comprobante"}
        </a>
      ) : (
        <span className="flex h-11 items-center justify-center text-center text-xs text-ink-secondary">
          El cliente no dejó teléfono
        </span>
      )}
      <Button
        variant="secondary"
        className="px-2 text-[13px]"
        icon={<Check className="size-4 shrink-0" />}
        onClick={onPaid}
        disabled={disabled}
      >
        Marcar pagado
      </Button>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { AlertTriangle } from "lucide-react";
import { Order } from "@/src/schemas";
import { Button, TextAreaField, cn } from "@/components/ui/fluvi";
import DialogShell from "@/components/inventory/DialogShell";
import { getOrderTicketLabel } from "./order-utils";

type CancelOrderDialogProps = {
  open: boolean;
  order: Order | null;
  isLoading: boolean;
  onClose: () => void;
  onConfirm: (orderId: number, reason?: string) => void;
};

const MAX_REASON = 200;
const QUICK_REASONS = [
  "Producto agotado",
  "Fuera de cobertura",
  "Cocina cerrada",
  "Pedido duplicado",
];

export default function CancelOrderDialog({
  open,
  order,
  isLoading,
  onClose,
  onConfirm,
}: CancelOrderDialogProps) {
  const [reason, setReason] = useState("");

  useEffect(() => {
    if (!open) {
      setReason("");
    }
  }, [open, order?.id]);

  if (!order) return null;

  const isPending = order.status === "PENDING";
  // "Ticket #07" → "ticket #07" para la frase del título
  const ticketLabel = getOrderTicketLabel(order).replace(/^\w/, (c) => c.toLowerCase());

  const title = isPending ? `¿Rechazar el ${ticketLabel}?` : `¿Cancelar el ${ticketLabel}?`;

  const description = isPending
    ? "El cliente será notificado de la cancelación. Esta acción no se puede deshacer."
    : "El pedido ya está en cocina. Al cancelarlo, el stock descontado de sus recetas se devolverá al inventario.";

  const confirmLabel = isPending
    ? isLoading
      ? "Rechazando..."
      : "Rechazar pedido"
    : isLoading
      ? "Cancelando..."
      : "Cancelar pedido";

  const handleSubmit = () => {
    onConfirm(order.id, reason.trim() || undefined);
  };

  return (
    <DialogShell
      open={open}
      onClose={onClose}
      disableClose={isLoading}
      showCloseButton={false}
      width={460}
      icon={<AlertTriangle className="size-5" />}
      iconTone="danger"
      title={title}
      description={description}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={isLoading}>
            Volver
          </Button>
          <Button variant="danger" onClick={handleSubmit} loading={isLoading}>
            {confirmLabel}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-3">
        <TextAreaField
          label="Motivo (opcional)"
          placeholder="Ej. Producto agotado, solicitud del cliente..."
          value={reason}
          onChange={(e) => setReason(e.target.value.slice(0, MAX_REASON))}
          maxLength={MAX_REASON}
          disabled={isLoading}
          rows={3}
          help={`${reason.length}/${MAX_REASON} caracteres`}
        />
        <div className="flex flex-wrap gap-2">
          {QUICK_REASONS.map((r) => {
            const active = reason === r;
            return (
              <button
                key={r}
                type="button"
                disabled={isLoading}
                onClick={() => setReason(r)}
                className={cn(
                  "h-8 cursor-pointer rounded-full px-3 text-xs font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-50",
                  active
                    ? "bg-ink text-white"
                    : "border border-line bg-surface-card text-ink hover:bg-surface-muted",
                )}
              >
                {r}
              </button>
            );
          })}
        </div>
      </div>
    </DialogShell>
  );
}

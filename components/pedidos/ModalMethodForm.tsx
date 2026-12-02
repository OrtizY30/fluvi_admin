"use client";

import { createMethod } from "@/actions/paymentMethod/create-method-action";
import { Wallet } from "lucide-react";
import React, { useActionState } from "react";
import { useActionFeedback } from "@/src/hooks/useActionFeedback";
import { Button, TextField } from "@/components/ui/fluvi";
import DialogShell from "@/components/inventory/DialogShell";

/** Modal "Nuevo método de pago". El estado de apertura lo controla PaymentMethod. */
export default function ModalMethodForm({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [state, dispatch, isPending] = useActionState(createMethod, {
    errors: [],
    success: "",
    data: {
      name: "",
    },
  });

  useActionFeedback(state, {
    onSuccess: () => {
      onClose();
    },
  });

  return (
    <DialogShell
      open={open}
      onClose={onClose}
      disableClose={isPending}
      icon={<Wallet className="size-5" />}
      title="Nuevo método de pago"
      description="Tus clientes lo verán como opción al pagar su pedido."
    >
      <form action={dispatch} className="flex flex-col gap-5">
        <TextField
          name="name"
          label="Nombre del método"
          placeholder="Ej. Nequi, Efectivo, Datáfono"
          defaultValue={state.data.name || ""}
          autoFocus
        />
        <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
          <Button type="button" variant="secondary" onClick={onClose} disabled={isPending}>
            Cancelar
          </Button>
          <Button type="submit" loading={isPending}>
            Guardar método
          </Button>
        </div>
      </form>
    </DialogShell>
  );
}

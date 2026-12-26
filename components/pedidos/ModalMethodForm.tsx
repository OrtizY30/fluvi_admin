"use client";

import { createMethod } from "@/actions/paymentMethod/create-method-action";
import { ShieldCheck, Wallet } from "lucide-react";
import React, { useActionState, useState } from "react";
import { useActionFeedback } from "@/src/hooks/useActionFeedback";
import { Button, SelectField, TextAreaField, TextField } from "@/components/ui/fluvi";
import DialogShell from "@/components/inventory/DialogShell";
import { PAYMENT_METHOD_TYPES, type Methods, type PaymentMethodType } from "@/src/schemas";
import { PAYMENT_TYPE_INFO } from "./paymentTypes";

/**
 * Modal "Nuevo método de pago" / "Editar método de pago".
 * Nequi, Daviplata, llave Bre-B y transferencia llevan el dato donde el restaurante recibe el pago;
 * el cliente solo lo ve después de identificarse en el menú (y queda registrado).
 */
export default function ModalMethodForm({
  open,
  onClose,
  method,
}: {
  open: boolean;
  onClose: () => void;
  method?: Methods | null;
}) {
  const [state, dispatch, isPending] = useActionState(createMethod, {
    errors: [],
    success: "",
    data: {
      name: method?.name ?? "",
      type: method?.type ?? "NEQUI",
      accountValue: method?.accountValue ?? "",
      holderName: method?.holderName ?? "",
      bankName: method?.bankName ?? "",
      accountType: method?.accountType ?? "",
      instructions: method?.instructions ?? "",
    },
  });
  const [type, setType] = useState<PaymentMethodType>((state.data.type as PaymentMethodType) || "NEQUI");
  const [name, setName] = useState(state.data.name);
  const info = PAYMENT_TYPE_INFO[type];

  useActionFeedback(state, {
    onSuccess: () => {
      onClose();
    },
  });

  const changeType = (next: PaymentMethodType) => {
    // Si el nombre era el sugerido del tipo anterior, lo cambiamos por el del nuevo
    const wasDefault = !name.trim() || name === PAYMENT_TYPE_INFO[type].defaultName;
    setType(next);
    if (wasDefault) setName(PAYMENT_TYPE_INFO[next].defaultName);
  };

  return (
    <DialogShell
      open={open}
      onClose={onClose}
      disableClose={isPending}
      width={520}
      icon={<Wallet className="size-5" />}
      title={method ? "Editar método de pago" : "Nuevo método de pago"}
      description="Tus clientes lo verán como opción al pagar su pedido."
    >
      <form action={dispatch} className="flex flex-col gap-4">
        {method ? <input type="hidden" name="id" value={method.id} /> : null}
        <SelectField
          name="type"
          label="Tipo"
          value={type}
          onChange={(e) => changeType(e.target.value as PaymentMethodType)}
        >
          {PAYMENT_METHOD_TYPES.map((t) => (
            <option key={t} value={t}>
              {PAYMENT_TYPE_INFO[t].label}
            </option>
          ))}
        </SelectField>

        <TextField
          name="name"
          label="Nombre que ve el cliente"
          placeholder="Ej. Nequi, Efectivo, Datáfono"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={60}
          autoFocus={!method}
        />

        {info.valueLabel ? (
          <>
            <TextField
              key={`value-${type}`}
              name="accountValue"
              label={info.valueLabel}
              placeholder={info.valuePlaceholder}
              defaultValue={state.data.accountValue}
              inputMode={type === "NEQUI" || type === "DAVIPLATA" || type === "TRANSFER" ? "numeric" : undefined}
              maxLength={80}
              required={info.valueRequired}
            />
            <TextField
              name="holderName"
              label="Titular (opcional)"
              placeholder="A nombre de quién está"
              defaultValue={state.data.holderName}
              maxLength={80}
            />
            {info.bank || info.accountType ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {info.bank ? (
                  <TextField
                    name="bankName"
                    label={type === "BREB" ? "Banco (opcional)" : "Banco"}
                    placeholder="Ej. Bancolombia"
                    defaultValue={state.data.bankName}
                    maxLength={60}
                  />
                ) : null}
                {info.accountType ? (
                  <SelectField name="accountType" label="Tipo de cuenta" defaultValue={state.data.accountType}>
                    <option value="">Sin especificar</option>
                    <option value="ahorros">Ahorros</option>
                    <option value="corriente">Corriente</option>
                  </SelectField>
                ) : null}
              </div>
            ) : null}
          </>
        ) : null}

        <TextAreaField
          name="instructions"
          label="Instrucciones (opcional)"
          placeholder={
            info.valueLabel
              ? "Ej.: Envía el comprobante por WhatsApp al hacer el pedido."
              : "Ej.: Lleva el cambio exacto, por favor."
          }
          defaultValue={state.data.instructions}
          maxLength={300}
          rows={2}
        />

        {info.valueLabel ? (
          <p className="flex items-start gap-2 rounded-md bg-surface-muted p-3 text-xs text-ink-secondary">
            <ShieldCheck className="mt-0.5 size-4 shrink-0 text-success" aria-hidden />
            Por seguridad, tus clientes deben escribir su nombre, correo y celular antes de ver este dato. Cada
            consulta queda registrada.
          </p>
        ) : null}

        <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
          <Button type="button" variant="secondary" onClick={onClose} disabled={isPending}>
            Cancelar
          </Button>
          <Button type="submit" loading={isPending}>
            {method ? "Guardar cambios" : "Guardar método"}
          </Button>
        </div>
      </form>
    </DialogShell>
  );
}

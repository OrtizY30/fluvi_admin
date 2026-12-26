import type { PaymentMethodType } from "@/src/schemas";

/** Cómo se pide y se muestra cada tipo de método de pago en el admin. */
export const PAYMENT_TYPE_INFO: Record<
  PaymentMethodType,
  {
    label: string;
    defaultName: string;
    /** Etiqueta del campo principal; null = no lleva datos. */
    valueLabel: string | null;
    valuePlaceholder?: string;
    valueRequired?: boolean;
    bank?: boolean;
    accountType?: boolean;
  }
> = {
  CASH: { label: "Efectivo", defaultName: "Efectivo", valueLabel: null },
  CARD: { label: "Tarjeta / datáfono", defaultName: "Datáfono", valueLabel: null },
  NEQUI: { label: "Nequi", defaultName: "Nequi", valueLabel: "Número de celular", valuePlaceholder: "3001234567", valueRequired: true },
  DAVIPLATA: { label: "Daviplata", defaultName: "Daviplata", valueLabel: "Número de celular", valuePlaceholder: "3001234567", valueRequired: true },
  BREB: {
    label: "Llave Bre-B",
    defaultName: "Llave Bre-B",
    valueLabel: "Llave",
    valuePlaceholder: "Celular, correo, cédula o @llave",
    valueRequired: true,
    bank: true,
  },
  TRANSFER: {
    label: "Transferencia bancaria",
    defaultName: "Transferencia",
    valueLabel: "Número de cuenta",
    valuePlaceholder: "Solo números",
    valueRequired: true,
    bank: true,
    accountType: true,
  },
  OTHER: { label: "Otro", defaultName: "", valueLabel: "Dato para pagar (opcional)", valuePlaceholder: "Ej.: link de pago o número" },
};

/** Oculta el dato en el listado: "300•••4567". */
export function maskValue(v: string | null | undefined) {
  if (!v) return "";
  if (v.length <= 6) return v.slice(0, 1) + "•••";
  return `${v.slice(0, 3)}•••${v.slice(-4)}`;
}

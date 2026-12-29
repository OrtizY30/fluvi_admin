"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus, Wallet } from "lucide-react";
import { Badge, Button, SelectField, SideDrawer } from "@/components/ui/fluvi";
import DialogShell from "@/components/inventory/DialogShell";
import { ORDER_STATUS_META, isActiveStatus } from "@/components/orders/order-status";
import type { MethodsApiResponseType } from "@/src/schemas";
import { money, tableGuests, tableTotal, type DiningTable } from "./types";

/** Cuenta de una mesa ocupada: pedidos, total, agregar más y cobrar. */
export default function TableAccount({
  table,
  paymentMethods,
  busy,
  onClose,
  onAdd,
  onCharge,
}: {
  table: DiningTable;
  paymentMethods: MethodsApiResponseType;
  busy: boolean;
  onClose: () => void;
  onAdd: () => void;
  onCharge: (paymentMethodId: number) => void;
}) {
  const methods = paymentMethods.filter((m) => m.active);
  const [charging, setCharging] = useState(false);
  const [methodId, setMethodId] = useState(methods[0]?.id ?? 0);
  const total = tableTotal(table);
  const guests = tableGuests(table);
  const undelivered = table.orders.filter((o) => isActiveStatus(o.status)).length;

  return (
    <SideDrawer
      open
      onClose={onClose}
      title={table.name}
      subtitle={`${guests > 0 ? `${guests} de ` : ""}${table.seats} puestos · ${table.zone}`}
      footer={
        <>
          <Button variant="secondary" size="lg" className="flex-1" icon={<Plus className="size-4" />} onClick={onAdd}>
            Agregar
          </Button>
          <Button size="lg" className="flex-[1.5]" onClick={() => setCharging(true)}>
            Cobrar {money(total)}
          </Button>
        </>
      }
    >
      <ul className="flex flex-col divide-y divide-line">
        {table.orders.map((o) => (
          <li key={o.id} className="py-3 first:pt-0">
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-2">
                <Link
                  href={`/admin/lista-pedidos?pedido=${o.id}`}
                  className="text-sm font-extrabold text-ink underline underline-offset-2"
                >
                  Pedido #{o.ticketNumber}
                </Link>
                <Badge tone={ORDER_STATUS_META[o.status].tone}>{ORDER_STATUS_META[o.status].label}</Badge>
              </span>
              <span className="text-sm font-extrabold text-ink">{money(o.total)}</span>
            </div>
            <ul className="mt-1.5 flex flex-col gap-0.5 text-sm text-ink-secondary">
              {o.items.map((i) => (
                <li key={i.id}>
                  {i.quantity}× {i.productName}
                  {i.variantName ? ` (${i.variantName})` : ""}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>

      <DialogShell
        open={charging}
        onClose={() => setCharging(false)}
        title={`Cobrar ${table.name}: ${money(total)}`}
        description={
          undelivered > 0
            ? `Hay ${undelivered === 1 ? "1 pedido" : `${undelivered} pedidos`} sin entregar. Al cobrar, la mesa queda libre y ${undelivered === 1 ? "sigue" : "siguen"} en la lista de pedidos.`
            : "La mesa queda libre y los pedidos quedan pagados."
        }
        icon={<Wallet className="size-5" />}
        footer={
          methods.length > 0 ? (
            <Button size="lg" fullWidth loading={busy} onClick={() => onCharge(methodId)}>
              Cobrar y liberar mesa
            </Button>
          ) : undefined
        }
      >
        {methods.length > 0 ? (
          <SelectField label="¿Cómo pagó?" value={methodId} onChange={(e) => setMethodId(Number(e.target.value))}>
            {methods.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </SelectField>
        ) : (
          <p className="text-sm text-ink">
            Primero activa un método de pago en{" "}
            <Link href="/admin/pedidos" className="font-bold underline">
              Métodos de pago
            </Link>
            .
          </p>
        )}
      </DialogShell>
    </SideDrawer>
  );
}

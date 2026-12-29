"use client";

import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/fluvi";
import DialogShell from "@/components/inventory/DialogShell";

/** Confirmación para borrar pedidos de prueba (no se puede deshacer). */
export default function DeleteOrdersDialog({
  count,
  total,
  loading,
  onClose,
  onConfirm,
}: {
  count: number;
  total: string;
  loading: boolean;
  onClose: () => void;
  onConfirm: () => void;
}) {
  return (
    <DialogShell
      open={count > 0}
      onClose={onClose}
      disableClose={loading}
      icon={<Trash2 className="size-5" />}
      iconTone="danger"
      title={count === 1 ? "¿Eliminar este pedido?" : `¿Eliminar ${count} pedidos?`}
      description={`Suman ${total}. Se borran del todo y no se pueden recuperar.`}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={loading}>
            Volver
          </Button>
          <Button variant="danger" onClick={onConfirm} loading={loading}>
            {count === 1 ? "Eliminar pedido" : `Eliminar ${count} pedidos`}
          </Button>
        </>
      }
    >
      <ul className="list-disc space-y-1 pl-5 text-sm text-ink-secondary">
        <li>Los insumos que descontaron vuelven al inventario.</li>
        <li>Dejan de contar en ventas, finanzas y estadísticas.</li>
        <li>Úsalo solo con pedidos de prueba. Si fue un pedido real que no salió, mejor cancélalo.</li>
      </ul>
    </DialogShell>
  );
}

"use client";

import { useState } from "react";
import { addStock } from "@/actions/inventory/ingredients-actions";
import { toast } from "@/src/lib/toast";
import { FluviToast } from "../ui/FluviToast";
import { PackagePlus, Scale } from "lucide-react";
import { Button, TextField } from "@/components/ui/fluvi";
import DialogShell from "./DialogShell";

type AddStockModalProps = {
  open: boolean;
  onClose: () => void;
  ingredientId: number;
  ingredientName: string;
};

export default function AddStockModal({
  open,
  onClose,
  ingredientId,
  ingredientName,
}: AddStockModalProps) {
  const [quantity, setQuantity] = useState<number>(0);
  const [cost, setCost] = useState<number>(0);
  const [expirationDate, setExpirationDate] = useState<string>("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (quantity <= 0) {
      toast.error(
        <FluviToast type="error" msg="La cantidad debe ser mayor a 0" />,
      );
      return;
    }
    setLoading(true);
    try {
      const res = await addStock(ingredientId, quantity, cost, expirationDate || null);
      if (res.error) {
        toast.error(<FluviToast type="error" msg={res.error} />);
      } else {
        toast.success(
          <FluviToast type="success" msg="Stock actualizado correctamente" />,
        );
        onClose();
      }
    } catch {
      toast.error(<FluviToast type="error" msg="Error al actualizar stock" />);
    } finally {
      setLoading(false);
    }
  };

  return (
    <DialogShell
      open={open}
      onClose={onClose}
      disableClose={loading}
      icon={<PackagePlus className="size-5" />}
      iconTone="success"
      title="Registrar compra"
      description={
        <>
          Insumo: <span className="font-bold text-ink">{ingredientName}</span>
        </>
      }
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={loading}>
            Cancelar
          </Button>
          <Button onClick={handleSubmit} loading={loading}>
            {loading ? "Registrando..." : "Registrar entrada"}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <TextField
          label="Cantidad a añadir"
          type="number"
          required
          value={Number.isFinite(quantity) ? quantity : ""}
          onChange={(e) => setQuantity(parseFloat(e.target.value))}
          autoFocus
          icon={<Scale className="size-4" />}
        />
        <TextField
          label="Costo total de esta compra"
          type="number"
          prefix="$"
          value={Number.isFinite(cost) ? cost : ""}
          onChange={(e) => setCost(parseFloat(e.target.value))}
          help="Opcional. Se usará para recalcular el costo promedio unitario."
        />
        <TextField
          label="Fecha de vencimiento de este lote"
          type="date"
          value={expirationDate}
          onChange={(e) => setExpirationDate(e.target.value)}
        />
      </div>
    </DialogShell>
  );
}

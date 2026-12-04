"use client";

import { useState } from "react";
import { recordWaste } from "@/actions/inventory/ingredients-actions";
import { toast } from "@/src/lib/toast";
import { FluviToast } from "../ui/FluviToast";
import { Scale, Trash2 } from "lucide-react";
import { Button, TextAreaField, TextField } from "@/components/ui/fluvi";
import DialogShell from "./DialogShell";

type WasteReportModalProps = {
  open: boolean;
  onClose: () => void;
  ingredientId: number;
  ingredientName: string;
};

export default function WasteReportModal({
  open,
  onClose,
  ingredientId,
  ingredientName,
}: WasteReportModalProps) {
  const [quantity, setQuantity] = useState<number>(0);
  const [reason, setReason] = useState<string>("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (quantity <= 0) {
      toast.error(
        <FluviToast type="error" msg="La cantidad debe ser mayor a 0" />,
      );
      return;
    }
    if (!reason.trim()) {
      toast.error(
        <FluviToast type="error" msg="El motivo es obligatorio" />,
      );
      return;
    }
    setLoading(true);
    try {
      const res = await recordWaste(ingredientId, quantity, reason);
      if (res.error) {
        toast.error(<FluviToast type="error" msg={res.error} />);
      } else {
        toast.success(
          <FluviToast type="success" msg="Merma registrada correctamente" />,
        );
        onClose();
      }
    } catch {
      toast.error(<FluviToast type="error" msg="Error al registrar merma" />);
    } finally {
      setLoading(false);
    }
  };

  return (
    <DialogShell
      open={open}
      onClose={onClose}
      disableClose={loading}
      icon={<Trash2 className="size-5" />}
      iconTone="danger"
      title="Reportar merma"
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
          <Button variant="danger" onClick={handleSubmit} loading={loading}>
            {loading ? "Registrando..." : "Reportar merma"}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <TextField
          label="Cantidad desperdiciada"
          type="number"
          required
          value={Number.isFinite(quantity) ? quantity : ""}
          onChange={(e) => setQuantity(parseFloat(e.target.value))}
          autoFocus
          icon={<Scale className="size-4" />}
        />
        <TextAreaField
          label="Motivo de la merma"
          placeholder="Ej: Producto vencido, dañado, error de cocina"
          required
          rows={2}
          value={reason}
          onChange={(e) => setReason(e.target.value)}
        />
      </div>
    </DialogShell>
  );
}

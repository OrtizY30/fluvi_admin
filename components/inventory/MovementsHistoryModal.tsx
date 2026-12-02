"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { History } from "lucide-react";
import { getMovements } from "@/actions/inventory/ingredients-actions";
import { Button } from "@/components/ui/fluvi";
import DialogShell from "./DialogShell";
import MovementsTable from "./MovementsTable";
import type { MovementLike } from "./inventory-utils";

type MovementsHistoryModalProps = {
  open: boolean;
  onClose: () => void;
  ingredientId: number;
  ingredientName: string;
  unit?: string | null;
};

export default function MovementsHistoryModal({
  open,
  onClose,
  ingredientId,
  ingredientName,
  unit,
}: MovementsHistoryModalProps) {
  const [movements, setMovements] = useState<MovementLike[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (open && ingredientId) {
      const fetchMovements = async () => {
        setLoading(true);
        try {
          const res = await getMovements(ingredientId);
          setMovements(res);
        } catch (err) {
          console.error("Error fetching movements:", err);
        } finally {
          setLoading(false);
        }
      };
      fetchMovements();
    }
  }, [open, ingredientId]);

  return (
    <DialogShell
      open={open}
      onClose={onClose}
      width={760}
      icon={<History className="size-5" />}
      title="Historial de movimientos"
      description={`Insumo: ${ingredientName} (ID: #${ingredientId})`}
      footer={
        <>
          <Link
            href={`/admin/inventario/movimientos?insumo=${ingredientId}`}
            className="inline-flex h-11 items-center justify-center rounded-md px-4 text-sm font-bold text-ink hover:bg-surface-muted"
          >
            Ver página de movimientos
          </Link>
          <Button variant="secondary" onClick={onClose}>
            Cerrar
          </Button>
        </>
      }
    >
      <MovementsTable movements={movements} loading={loading} unit={unit} maxHeight={400} />
    </DialogShell>
  );
}

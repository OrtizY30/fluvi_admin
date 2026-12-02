"use client";

import { Branch } from "@/src/schemas";
import React, { useState } from "react";
import { AlertTriangle, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/fluvi";
import DialogShell from "@/components/inventory/DialogShell";
import ConfirmDeleteBranch from "./ConfirmDeleteBranch";

type BtnDeleteBranchProps = {
  branchId: Branch["id"];
  branchName?: string;
};
export default function BtnDeleteBranch({ branchId, branchName }: BtnDeleteBranchProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        className="text-danger hover:bg-danger-soft"
        icon={<Trash2 className="size-4" />}
        onClick={() => setOpen(true)}
      >
        Eliminar
      </Button>
      <DialogShell
        open={open}
        onClose={() => setOpen(false)}
        icon={<AlertTriangle className="size-5" />}
        iconTone="danger"
        title={branchName ? `¿Eliminar "${branchName}"?` : "¿Eliminar tienda?"}
        description="Esta acción no se puede deshacer. Tus clientes ya no podrán elegir esta tienda."
      >
        <ConfirmDeleteBranch branchId={branchId} closedModal={() => setOpen(false)} />
      </DialogShell>
    </>
  );
}

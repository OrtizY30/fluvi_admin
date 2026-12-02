import React, { useState } from "react";
import StoreForm from "../tiendas/StoreForm";
import { Pencil } from "lucide-react";
import { Branch } from "@/src/schemas";

/** Abre el drawer de StoreForm (del módulo Tiendas). Con `branch` edita esa tienda; sin él, crea una. */
export default function BtnEditStore({ branch, label = "Editar" }: { branch?: Branch; label?: string }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex cursor-pointer items-center gap-1 text-[13px] font-bold text-brand-primary hover:text-brand-hover"
      >
        <Pencil className="size-3.5" />
        {label}
      </button>

      <StoreForm open={open} onClose={() => setOpen(false)} branch={branch} />
    </>
  );
}

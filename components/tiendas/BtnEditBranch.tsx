"use client";

import { Branch } from "@/src/schemas";
import React, { useState } from "react";
import { Pencil } from "lucide-react";
import { Button } from "@/components/ui/fluvi";
import StoreForm from "./StoreForm";

type BtnEditBranchProps = {
  branch: Branch;
};
export default function BtnEditBranch({ branch }: BtnEditBranchProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        variant="secondary"
        size="sm"
        icon={<Pencil className="size-4" />}
        onClick={() => setOpen(true)}
      >
        Editar
      </Button>

      <StoreForm open={open} onClose={() => setOpen(false)} branch={branch} />
    </>
  );
}

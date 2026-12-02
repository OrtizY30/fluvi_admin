"use client";

import React, { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/fluvi";
import StoreForm from "./StoreForm";

export default function BtnNewStore() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button icon={<Plus className="size-4" />} onClick={() => setOpen(true)}>
        Nueva tienda
      </Button>

      <StoreForm open={open} onClose={() => setOpen(false)} />
    </>
  );
}

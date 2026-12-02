import React, { useState } from "react";
import ModifiersGroupDrawer from "./ModifiersGroupDrawer";
import { Settings2 } from "lucide-react";

export default function OpenDrawerModifiersGroup() {
  const [open, setOpen] = useState(false);

  const openForm = () => {
    setOpen(true);
  };


  return (
    <>
      <button
        onClick={openForm}
        type="button"
        title="Gestionar grupos de modificadores"
        className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-md border border-line-strong bg-surface-card px-3 text-[13px] font-bold text-ink transition-colors hover:bg-surface-muted"
      >
        <Settings2 strokeWidth={2} className="size-4" />
        Gestionar
      </button>
      <ModifiersGroupDrawer open={open} setOpen={() => setOpen(false)} />
    </>
  );
}

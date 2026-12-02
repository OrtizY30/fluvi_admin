import BtnCreateVariantGroup from "./BtnCreateVariantGroup";
import { Product } from "@/src/schemas";
import ConfirmDeleteVariants from "./ConfirmDeleteVariants";
import { useState } from "react";
import { cn } from "@/components/ui/fluvi";

/** Control segmentado "Precio único" / "Con variantes". */
export default function TabVariants({
  product,
  modeSimple,
  setModeSimple,
}: {
  modeSimple: boolean;
  setModeSimple: (mode: boolean) => void;
  product: Product;
}) {
  const [openDialog, setOpenDialog] = useState(false);

  const handleClickSimple = () => {
    if (product.variantGroup) {
      // hay variantes: pedir confirmación para borrar
      setOpenDialog(true);
    } else {
      // no hay variantes: solo forzar el modo simple
      setModeSimple(true);
    }
  };

  const handleClose = () => setOpenDialog(false);

  return (
    <>
      <div className="grid grid-cols-2 gap-1 rounded-md bg-surface-muted p-1">
        <button
          disabled={!product.variantGroup}
          type="button"
          onClick={handleClickSimple}
          aria-pressed={modeSimple}
          className={cn(
            "h-9 cursor-pointer rounded-sm text-[13px] font-bold transition-colors disabled:cursor-default",
            modeSimple ? "bg-surface-card text-ink shadow-soft" : "text-ink-secondary hover:text-ink",
          )}
        >
          Precio único
        </button>

        <BtnCreateVariantGroup
          active={!modeSimple}
          onCreated={() => setModeSimple(false)} // 👈 cambia a variantes
          product={product}
        />
      </div>

      {product.variantGroup && (
        <ConfirmDeleteVariants
          handleClose={handleClose}
          open={openDialog}
          variantGroup={product.variantGroup}
          onDeleted={() => {
            // 👇 cambiar a modo simple al eliminar
            setModeSimple(true);
            handleClose();
          }}
        />
      )}
    </>
  );
}

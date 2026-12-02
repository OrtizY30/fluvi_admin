import { Product } from "@/src/schemas";
import React, { useEffect, useState } from "react";
import TabVariants from "../variantGroup/TabVariants";
import { VariantGroupDetails } from "../variantGroup/VariantGroupDetails";
import { TextField } from "@/components/ui/fluvi";

type ModeSimpleProps = {
  product: Product;
  price: number;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
};
export default function ModeSimple({ product, price, onChange }: ModeSimpleProps) {
  // Arranca en "precio único" si el producto NO tiene grupo de variantes.
  const [modeSimple, setModeSimple] = useState(!product?.variantGroup);

  // 👇 si el servidor revalida y el producto cambia, reflejamos el modo
  useEffect(() => {
    setModeSimple(!product?.variantGroup);
  }, [product?.variantGroup]);

  return (
    <>
      <TabVariants product={product} modeSimple={modeSimple} setModeSimple={setModeSimple} />

      {modeSimple ? (
        <TextField
          type="number"
          inputMode="decimal"
          name="price"
          label="Precio de venta"
          prefix="$"
          min={0}
          value={price}
          onChange={onChange}
        />
      ) : (
        <VariantGroupDetails product={product} />
      )}
    </>
  );
}

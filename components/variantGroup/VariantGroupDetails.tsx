"use client";

import { Product, Variant } from "@/src/schemas";
import { useEffect, useState } from "react";
import InputVariant from "./variant/InputVariant";
import BtnDeleteVariant from "./variant/BtnDeleteVariant";
import { formatCurrency } from "@/src/utils";
import { useUserStore } from "@/store/useUserStore";
import InputVariantPrice from "./variant/InputVariantPrice";
import RecipeManager from "../inventory/RecipeManager";
import InputVariantGroup from "./InputVariantGroup";
import BtnCreateVariant from "./variant/BtnCreateVariant";
import { OptionGroupCard, OptionRow } from "../modifiersGroup/OptionGroupCard";

/** Grupo de variantes del producto con el estilo del acordeón del sistema. */
export function VariantGroupDetails({ product }: { product: Product }) {
  const user = useUserStore((state) => state.user);
  const [items, setItems] = useState<Variant[]>(product?.variantGroup?.variants ?? []);
  const [open, setOpen] = useState(true);
  const [editing, setEditing] = useState<number | null>(null);

  // si las variantes vienen del server y pueden cambiar, sincroniza:
  useEffect(
    () => setItems(product?.variantGroup?.variants ?? []),
    [product?.variantGroup?.variants],
  );

  const handleVariantPriceUpdated = (variantId: number, price: number) => {
    setItems((prev) => prev.map((item) => (item.id === variantId ? { ...item, price } : item)));
  };

  const group = product?.variantGroup;

  if (!group) {
    return (
      <p className="rounded-md border border-dashed border-line-strong px-4 py-5 text-center text-[13px] text-ink-secondary">
        Preparando tus variantes…
      </p>
    );
  }

  return (
    <OptionGroupCard
      title={group.title || "Variantes"}
      meta={`${items.length} ${items.length === 1 ? "opción" : "opciones"} · Obligatorio · Elige 1`}
      count={items.length}
      expanded={open}
      onToggle={() => setOpen((v) => !v)}
      footer={<BtnCreateVariant variantGroup={group} />}
    >
      <div className="px-3 pb-3 pt-3">
        <InputVariantGroup variantGroup={group} />
      </div>
      {items.length ? (
        <div className="border-t border-line">
          {items.map((variant) => (
            <OptionRow
              key={variant.id}
              name={variant.name}
              price={formatCurrency(variant.price, user?.country || "")}
              editing={editing === variant.id}
              onEdit={() => setEditing((cur) => (cur === variant.id ? null : variant.id))}
              deleteSlot={<BtnDeleteVariant variant={variant} />}
            >
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_160px]">
                <InputVariant variant={variant} />
                <InputVariantPrice
                  variant={variant}
                  onPriceUpdated={(price) => handleVariantPriceUpdated(variant.id, price)}
                />
              </div>
              <RecipeManager variantId={variant.id} initialRecipe={variant.recipeItems} compact />
            </OptionRow>
          ))}
        </div>
      ) : (
        <p className="border-t border-line px-3 py-4 text-center text-[13px] text-ink-secondary">
          Aún no tienes variantes. Agrega la primera, por ejemplo «Mediana».
        </p>
      )}
    </OptionGroupCard>
  );
}

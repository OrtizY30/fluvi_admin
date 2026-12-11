"use client";

import { Switch, TextField } from "@/components/ui/fluvi";
import { Product } from "@/src/schemas";
import OpenDrawerModifiersGroup from "../modifiersGroup/OpenDrawerModifiersGroup";
import { useModifiersStore } from "@/store/useModifiersStore";
import ModifiersDetail from "../modifiersGroup/Modifiers/ModifiersDetail";
import RecipeManager from "../inventory/RecipeManager";
import { useCanOperate } from "@/store/usePlanStore";
type modifiersGroup = {
  id: number;
  name: string;
  modifiers: {
    id: number;
    name: string;
    price: number | null;
    discount?: number | undefined;
  }[];
  required: boolean;
  position: number;
  maxSelections: number;
};
type FormData = {
  name: string;
  price: number;
  description: string;
  image: string;
  isOnSale: boolean;
  discount: number;
  modifiers: number[];
  modifiersGroup: modifiersGroup[];
};

type Props = {
  modifiers: number[];
  onChange: (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => void;
  setFormData: React.Dispatch<React.SetStateAction<FormData>>;
  formData: FormData;
  product: Product;
};

export default function OpcionesAvanzadas({
  setFormData,
  formData,
  onChange,
  product,
}: Props) {
  const modifiersGroup = useModifiersStore((state) => state.modifierGroups);
  const canOperate = useCanOperate();

  const handleSaleChange = (checked: boolean) => {
    setFormData((prev: FormData) => ({
      ...prev,
      isOnSale: checked,
    }));

    onChange({
      target: {
        name: "isOnSale",
        value: checked ? "true" : "false",
        type: "checkbox",
        checked,
      },
    } as unknown as React.ChangeEvent<HTMLInputElement>);
  };

  return (
    <>
      {/* Oferta */}
      <section className="flex flex-col gap-4 rounded-lg border border-line bg-surface-card p-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="text-sm font-bold text-ink">Producto en oferta</h3>
            <p className="text-xs text-ink-secondary">
              Muestra un precio especial y el precio anterior tachado.
            </p>
          </div>
          <Switch checked={formData.isOnSale} onChange={handleSaleChange} aria-label="Producto en oferta" />
        </div>

        {formData.isOnSale && (
          <TextField
            type="number"
            inputMode="decimal"
            name="discount"
            label="Precio en oferta"
            prefix="$"
            placeholder="0"
            min={0}
            value={formData.discount}
            onChange={onChange}
          />
        )}
      </section>

      {/* Modificadores */}
      <section className="flex flex-col gap-3 rounded-lg border border-line bg-surface-card p-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="text-sm font-bold text-ink">Modificadores</h3>
            <p className="text-xs text-ink-secondary">
              Marca los grupos de extras que aplican a este producto.
            </p>
          </div>
          <OpenDrawerModifiersGroup />
        </div>

        {modifiersGroup.length > 0 ? (
          <div className="overflow-hidden rounded-md border border-line">
            {modifiersGroup.map((group) => (
              <ModifiersDetail key={group.id} product={product} modifiersGroup={group} />
            ))}
          </div>
        ) : (
          <p className="rounded-md border border-dashed border-line-strong px-4 py-5 text-center text-[13px] text-ink-secondary">
            Aún no tienes grupos de modificadores. Créalos en «Gestionar».
          </p>
        )}
      </section>

      {/* Receta y costeo (solo con pedidos en línea: el inventario se descuenta con cada pedido) */}
      {canOperate && (
        <section className="rounded-lg border border-line bg-surface-card p-5">
          <RecipeManager
            productId={product.id}
            initialRecipe={product.recipeItems}
            productPrice={formData.price}
          />
        </section>
      )}
    </>
  );
}

"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Category, Product } from "@/src/schemas";
import { formatCurrency } from "@/src/utils";
import { useUserStore } from "@/store/useUserStore";
import { ClipboardList, GripVertical, ImageIcon, Pencil } from "lucide-react";
import React, { useEffect, useState } from "react";
import ToggleAvailabilityButton from "../ui/ToggleAvailabilityButton";
import ProductForm from "./ProductForm";
import Image from "next/image";
import ProductMenu from "./ProductMenu";
import { Badge, cn } from "@/components/ui/fluvi";
import { iconBtnCls, isProductStockEmpty } from "./menuStyles";

export default function SortableProduct({
  product,
  category,
  dragDisabled = false,
}: {
  product: Product;
  category: Category;
  dragDisabled?: boolean;
}) {
  const [currentProduct, setCurrentProduct] = useState<Product>(product);
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({
      id: product.id,
      disabled: dragDisabled,
    });
  const user = useUserStore((state) => state.user);
  const country = user?.country || "";
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setCurrentProduct(product);
  }, [product]);

  const handleOpen = () => {
    setOpen(true);
  };

  const handleProductUpdated = (patch: Partial<Product>) => {
    setCurrentProduct((prev) => ({ ...prev, ...patch }));
  };

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const p = currentProduct;
  const soldOut = isProductStockEmpty(p);
  const hidden = !p.isAvailable;
  const onSale = Boolean(p.isOnSale && p.price > 0 && p.discount > 0);
  const discountPercent = onSale ? Math.round(((p.price - p.discount) / p.price) * 100) : 0;
  const variantPrices = p.variantGroup?.variants?.map((v) => v.price) ?? [];
  const minVariantPrice = variantPrices.length ? Math.min(...variantPrices) : 0;
  const modifiersCount = p.modifiers?.length ?? 0;
  const hasRecipe = (p.recipeItems?.length ?? 0) > 0;

  const priceBlock = (
    <div className="flex flex-col md:items-end">
      {onSale ? (
        <>
          <span className="text-[15px] font-extrabold leading-5 text-ink">
            {formatCurrency(p.discount, country)}
          </span>
          <span className="text-xs text-ink-disabled line-through">
            {formatCurrency(p.price, country)}
          </span>
        </>
      ) : p.price ? (
        <span className="text-[15px] font-extrabold leading-5 text-ink">
          {formatCurrency(p.price, country)}
        </span>
      ) : minVariantPrice ? (
        <span className="text-[15px] font-extrabold leading-5 text-ink">
          <span className="text-xs font-semibold text-ink-secondary">Desde </span>
          {formatCurrency(minVariantPrice, country)}
        </span>
      ) : (
        <span className="text-[13px] font-semibold text-ink-disabled">Sin precio</span>
      )}
    </div>
  );

  return (
    <>
      <div
        ref={setNodeRef}
        style={style}
        className={cn(
          "relative flex items-center gap-3 border-t border-line px-3 py-3 transition-colors md:px-4",
          soldOut ? "bg-danger-soft/40 hover:bg-danger-soft/60" : "bg-surface-card hover:bg-surface-page",
          isDragging && "z-10 shadow-overlay",
        )}
      >
        {/* Handle de arrastre */}
        {!dragDisabled && (
          <button
            type="button"
            aria-label={`Arrastrar ${p.name}`}
            className="hidden cursor-grab touch-none text-ink-disabled hover:text-ink-secondary active:cursor-grabbing md:flex"
            {...attributes}
            {...listeners}
          >
            <GripVertical className="size-4" strokeWidth={2} />
          </button>
        )}

        {/* Foto */}
        <button
          type="button"
          onClick={handleOpen}
          aria-label={`Editar ${p.name}`}
          className="relative size-12 shrink-0 cursor-pointer overflow-hidden rounded-md bg-surface-muted md:size-16"
        >
          {p.image ? (
            <Image
              src={p.image}
              alt={p.name}
              fill
              sizes="64px"
              className={cn("object-cover", soldOut && "grayscale")}
            />
          ) : (
            <span className="flex size-full items-center justify-center text-ink-disabled">
              <ImageIcon className="size-5" strokeWidth={2} />
            </span>
          )}
        </button>

        {/* Nombre, badges y descripción */}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={handleOpen}
              className="min-w-0 cursor-pointer truncate text-left text-[15px] font-bold text-ink hover:text-brand-primary"
            >
              {p.name}
            </button>
            {onSale && (
              <Badge tone="accent" dot={false}>
                -{discountPercent}%
              </Badge>
            )}
            {soldOut && <Badge tone="danger">Agotado</Badge>}
            {hidden && <Badge tone="neutral">Oculto</Badge>}
            {hasRecipe && (
              <span title="Este producto tiene una receta vinculada" className="text-ink-secondary">
                <ClipboardList className="size-3.5" strokeWidth={2.5} />
              </span>
            )}
          </div>
          <p className="mt-0.5 truncate text-[13px] text-ink-secondary">
            {p.description || (modifiersCount ? "" : "Sin descripción")}
            {modifiersCount > 0 && (
              <>
                {p.description ? " · " : ""}
                {modifiersCount} {modifiersCount === 1 ? "modificador" : "modificadores"}
              </>
            )}
          </p>
          <div className="mt-1 md:hidden">{priceBlock}</div>
        </div>

        <div className="hidden w-28 shrink-0 md:block">{priceBlock}</div>

        <ToggleAvailabilityButton product={currentProduct} />

        <div className="flex shrink-0 items-center">
          <button
            type="button"
            onClick={handleOpen}
            aria-label={`Editar ${p.name}`}
            title="Editar"
            className={cn(iconBtnCls, "hidden sm:inline-flex")}
          >
            <Pencil className="size-4" strokeWidth={2} />
          </button>
          <ProductMenu
            category={category}
            product={currentProduct}
            setOpen={() => setOpen(true)}
            canMove={!dragDisabled}
          />
        </div>
      </div>
      <ProductForm
        open={open}
        setOpen={() => setOpen(false)}
        product={currentProduct}
        onProductUpdated={handleProductUpdated}
      />
    </>
  );
}

import { createProduct } from "@/actions/product/create-product-action";
import React, { startTransition, useActionState } from "react";
import { Plus } from "lucide-react";
import { Category } from "@/src/schemas";
import { useActionFeedback } from "@/src/hooks/useActionFeedback";
import { Button } from "@/components/ui/fluvi";

/**
 * Crea un producto en la categoría indicada (misma server action de siempre).
 * - `outline`: botón rojo contorneado de 32px en el encabezado de la categoría.
 * - `primary`: acción principal del encabezado de la página.
 */
export default function BtnNewProduct({
  category,
  variant = "outline",
  disabled,
}: {
  category?: Category;
  variant?: "outline" | "primary";
  disabled?: boolean;
}) {
  const createProductWithCategory = createProduct.bind(null, category?.id ?? 0);
  const [state, dispatch, isPending] = useActionState(
    createProductWithCategory,
    {
      errors: [],
      success: "",
    }
  );

  useActionFeedback(state);

  const handleProduct = () => {
    if (!category) return;
    startTransition(() => {
      dispatch();
    });
  };

  if (variant === "primary") {
    return (
      <Button
        type="button"
        variant="primary"
        loading={isPending}
        disabled={disabled || !category}
        title={category ? `Se creará en «${category.name}»` : "Primero crea una categoría"}
        onClick={handleProduct}
        icon={<Plus className="size-4" strokeWidth={2.5} />}
      >
        Nuevo producto
      </Button>
    );
  }

  return (
    <button
      type="button"
      disabled={isPending || disabled || !category}
      onClick={handleProduct}
      className="hidden h-8 shrink-0 cursor-pointer items-center gap-1 rounded-md border border-brand-primary bg-surface-card px-2.5 text-[13px] font-bold text-brand-primary transition-colors hover:bg-brand-soft disabled:opacity-50 md:inline-flex"
    >
      {isPending ? (
        <span className="size-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />
      ) : (
        <Plus className="size-4" strokeWidth={2.5} />
      )}
      Producto
    </button>
  );
}

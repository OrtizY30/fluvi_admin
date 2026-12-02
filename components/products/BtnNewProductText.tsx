import { createProduct } from "@/actions/product/create-product-action";
import React, { startTransition, useActionState } from "react";
import { Plus } from "lucide-react";
import { Category } from "@/src/schemas";
import { useActionFeedback } from "@/src/hooks/useActionFeedback";

/** Pie de la categoría: "+ Agregar producto a {categoría}" (también visible en móvil). */
export default function BtnNewProductText({ category }: { category: Category }) {
  const createProductWithCategory = createProduct.bind(null, category.id);
  const [state, dispatch, isPending] = useActionState(
    createProductWithCategory,
    {
      errors: [],
      success: "",
    }
  );

  useActionFeedback(state);

  const handleProduct = () => {
    startTransition(() => {
      dispatch();
    });
  };
  return (
    <button
      type="button"
      disabled={isPending}
      onClick={handleProduct}
      className="flex w-full cursor-pointer items-center gap-2 border-t border-line px-4 py-3 text-left text-[13px] font-bold text-brand-primary transition-colors hover:bg-brand-soft disabled:opacity-50 md:px-5"
    >
      {isPending ? (
        <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
      ) : (
        <Plus className="size-4" strokeWidth={2.5} />
      )}
      <span className="truncate">Agregar producto a {category.name}</span>
    </button>
  );
}

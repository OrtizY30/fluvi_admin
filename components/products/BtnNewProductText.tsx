import { createProduct } from "@/actions/product/create-product-action";
import React, { startTransition, useActionState } from "react";
import { Plus } from "lucide-react";
import { CircularProgress } from "@mui/material";
import { Category } from "@/src/schemas";
import { useActionFeedback } from "@/src/hooks/useActionFeedback";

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
<div className="flex w-full justify-center items-center p-3">
    <button
      type="button"
      disabled={isPending}
      onClick={handleProduct}
      className=" md:hidden cursor-pointer flex items-center justify-center text-sm text-brand-primary"
    >
      {isPending ? (
        <CircularProgress  size="20px" />
      ) : (
        <p className="flex items-center gap-1">
          <Plus className="size-4" strokeWidth={2} /> Nuevo producto
        </p>
      )}
    </button>
    </div>
  );
}

import { createVariantGroup } from "@/actions/variantGroup/create-variantgroup-action";
import { Product } from "@/src/schemas";
import React, { startTransition, useActionState } from "react";
import { CircularProgress } from "@mui/material";
import { useActionFeedback } from "@/src/hooks/useActionFeedback";

export default function BtnCreateVariantGroup({
  product,
  onCreated,
}: {
  product: Product;
  onCreated: () => void;
}) {
  const createVariantGroupWithProductId = createVariantGroup.bind(
    null,
    product.id,
  );
  const [state, dispatch, isPending] = useActionState(
    createVariantGroupWithProductId,
    {
      errors: [],
      success: "",
    },
  );

  useActionFeedback(state, {
    onSuccess: () => {
      onCreated();
    },
  });

  const handleCreate = () => {
    startTransition(() => {
      dispatch();
    });
  };
  return (
    <button
      disabled={isPending || !!product.variantGroup}
      onClick={handleCreate}
      type="button"
      className="disabled:bg-[#E20A33] disabled:text-white disabled:shadow-md disabled:border disabled:border-transparent py-2 rounded-lg w-full cursor-pointer text-neutral-500 hover:bg-neutral-300 transition-all font-black text-xs uppercase"
    >
      {isPending ? (
        <CircularProgress size="16px" sx={{ color: "white" }} />
      ) : (
        "Variante"
      )}
    </button>
  );
}

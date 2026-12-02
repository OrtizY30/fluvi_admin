import { createVariantGroup } from "@/actions/variantGroup/create-variantgroup-action";
import { Product } from "@/src/schemas";
import React, { startTransition, useActionState } from "react";
import { cn } from "@/components/ui/fluvi";
import { useActionFeedback } from "@/src/hooks/useActionFeedback";

export default function BtnCreateVariantGroup({
  product,
  onCreated,
  active = false,
}: {
  product: Product;
  onCreated: () => void;
  active?: boolean;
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
      aria-pressed={active}
      className={cn(
        "flex h-9 cursor-pointer items-center justify-center rounded-sm text-[13px] font-bold transition-colors disabled:cursor-default",
        active ? "bg-surface-card text-ink shadow-soft" : "text-ink-secondary hover:text-ink",
      )}
    >
      {isPending ? (
        <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
      ) : (
        "Con variantes"
      )}
    </button>
  );
}

import { VariantGroup } from "@/src/schemas";
import React, { startTransition, useActionState } from "react";
import { addOptionBtnCls } from "@/components/modifiersGroup/OptionGroupCard";
import { createVariant } from "@/actions/variant/create-variant-action";
import { Plus } from "lucide-react";
import { useActionFeedback } from "@/src/hooks/useActionFeedback";

export default function BtnCreateVariant({
  variantGroup,
}: {
  variantGroup: VariantGroup;
}) {
  
  const createVariantWithId = createVariant.bind(null, variantGroup.id);
  const [state, dispatch, isPending] = useActionState(createVariantWithId, {
    errors: [],
    success: "",
  });

  useActionFeedback(state);

  const handleCreate = () => {
    startTransition(() => {
      dispatch();
    });
  };
  return (
    <button disabled={isPending} onClick={handleCreate} type="button" className={addOptionBtnCls}>
      {isPending ? (
        <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
      ) : (
        <Plus className="size-4" strokeWidth={2.5} />
      )}
      Agregar variante
    </button>
  );
}

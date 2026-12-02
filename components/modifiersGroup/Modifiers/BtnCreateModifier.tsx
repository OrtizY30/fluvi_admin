import { createModifier } from "@/actions/modifier/create-modifier-action";
import { ModifierGroup } from "@/src/schemas";
import { addOptionBtnCls } from "../OptionGroupCard";
import { Plus } from "lucide-react";
import React, { startTransition, useActionState } from "react";
import { useActionFeedback } from "@/src/hooks/useActionFeedback";

export default function BtnCreateModifier({
  modifiersGroup,
}: {
  modifiersGroup: ModifierGroup;
}) {
  const createModifierWithGroupId = createModifier.bind(
    null,
    modifiersGroup.id
  );
  const [state, dispatch, isPending] = useActionState(
    createModifierWithGroupId,
    {
      errors: [],
      success: "",
    }
  );

  useActionFeedback(state);

  const handleCreate = () => {
    startTransition(() => {
      dispatch();
    });
  };

  return (
    <button type="button" disabled={isPending} onClick={handleCreate} className={addOptionBtnCls}>
      {isPending ? (
        <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
      ) : (
        <Plus className="size-4" strokeWidth={2.5} />
      )}
      Agregar opción
    </button>
  );
}

import { createModifier } from "@/actions/modifier/create-modifier-action";
import { ModifierGroup } from "@/src/schemas";
import { CircularProgress } from "@mui/material";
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
    <button
      disabled={isPending}
      onClick={handleCreate}
      className="text-brand-primary mt-2 w-40 hover:underline text-sm transition-all font-bold cursor-pointer flex justify-center items-center gap-1"
    >
      {isPending ? <CircularProgress size="20px" /> : <><Plus className="size-4 "/> Agregar modificador</> }
    </button>
  );
}

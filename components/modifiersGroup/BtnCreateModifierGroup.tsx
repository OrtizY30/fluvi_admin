import React, { startTransition, useActionState } from "react";
import { createModifierGroup } from "@/actions/modifiersGroup/create-grupos-action";
import { Button } from "@/components/ui/fluvi";
import { Plus } from "lucide-react";
import { useActionFeedback } from "@/src/hooks/useActionFeedback";

export default function BtnCreateModifierGroup() {
  const [state, dispatch, isPending] = useActionState(createModifierGroup, {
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
    <Button
      type="button"
      variant="primary"
      fullWidth
      loading={isPending}
      onClick={handleCreate}
      icon={<Plus className="size-4" strokeWidth={2.5} />}
    >
      Nuevo grupo
    </Button>
  );
}

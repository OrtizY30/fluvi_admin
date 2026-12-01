import React, { startTransition, useActionState } from "react";
import { createModifierGroup } from "@/actions/modifiersGroup/create-grupos-action";
import { CircularProgress } from "@mui/material";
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
    <button  onClick={handleCreate} className="btn font-bold min-w-32 text-xs">
        {isPending ? (
              <CircularProgress size="20px" sx={{color: 'white'}}/>
             ) : (
              <p className="flex items-center gap-1"><Plus className="size-4" strokeWidth={1.5}/> Crear categoría</p>
             )}
    </button>
  );
}

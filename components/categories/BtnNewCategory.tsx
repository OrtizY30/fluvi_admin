"use client";

import { createCategory } from "@/actions/category/create-category-action";
import { PlusIcon } from "lucide-react";
import React, { startTransition, useActionState } from "react";
import { CircularProgress } from "@mui/material";
import { useActionFeedback } from "@/src/hooks/useActionFeedback";

export default function BtnNewCategory() {
  const [state, dispatch, isPending] = useActionState(createCategory, {
    errors: [],
    success: "",
  });

  useActionFeedback(state);

  const handleCategory = () => {
    startTransition(() => {
      dispatch();
    });
  };
  return (
    <button
      disabled={isPending}
      onClick={handleCategory}
      type="button"
      className="btn text-xs min-w-32 "
    >
      {isPending ? (
        <CircularProgress size="20px" sx={{color: 'white'}} />
      ) : (
        <>
          <PlusIcon className="size-4 font-extrabold" />
          Nueva Categoria
        </>
      )}
    </button>
  );
}

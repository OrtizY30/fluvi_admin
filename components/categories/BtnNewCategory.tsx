"use client";

import { createCategory } from "@/actions/category/create-category-action";
import { Plus } from "lucide-react";
import React, { startTransition, useActionState } from "react";
import { useActionFeedback } from "@/src/hooks/useActionFeedback";
import { Button } from "@/components/ui/fluvi";

/**
 * Crea una categoría nueva (misma server action de siempre).
 * - `secondary`: acción del encabezado.
 * - `primary`: estado vacío.
 * - `dashed`: botón punteado al final de la lista.
 */
export default function BtnNewCategory({
  variant = "secondary",
}: {
  variant?: "secondary" | "primary" | "dashed";
}) {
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

  if (variant === "dashed") {
    return (
      <button
        type="button"
        disabled={isPending}
        onClick={handleCategory}
        className="flex h-14 w-full cursor-pointer items-center justify-center gap-2 rounded-lg border-2 border-dashed border-line-strong bg-transparent text-sm font-bold text-ink-secondary transition-colors hover:border-brand-primary hover:bg-brand-soft hover:text-brand-primary disabled:opacity-50"
      >
        {isPending ? (
          <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
        ) : (
          <Plus className="size-4" strokeWidth={2.5} />
        )}
        Nueva categoría
      </button>
    );
  }

  return (
    <Button
      type="button"
      variant={variant}
      loading={isPending}
      onClick={handleCategory}
      icon={<Plus className="size-4" strokeWidth={2.5} />}
    >
      Nueva categoría
    </Button>
  );
}

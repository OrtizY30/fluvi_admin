"use client";

import { CircularProgress, DialogTitle } from "@mui/material";
import {
  Dispatch,
  SetStateAction,
  useActionState,
  useCallback,
  useState,
} from "react";
import { deleteCategory } from "@/actions/category/delete-category-action";
import { Category } from "@/src/schemas";
import { Eye, EyeClosed, TriangleAlert } from "lucide-react";
import { useActionFeedback } from "@/src/hooks/useActionFeedback";

type ConfirmDeleteCategoryProps = {
  setOpen: Dispatch<SetStateAction<boolean>>;
  category: Category;
};

export default function ConfirmDeleteCategory({
  category,
  setOpen,
}: ConfirmDeleteCategoryProps) {
  const [showPassword, setShowPassword] = useState(false);

  const handleClickShowPassword = () => setShowPassword((show) => !show);

const closeModal = useCallback(() => {
  setOpen(false);
}, [setOpen]); 

  const deleteCategoryWithId = deleteCategory.bind(null, category.id);
  const [state, dispatch, isPending] = useActionState(deleteCategoryWithId, {
    errors: [],
    success: "",
  });

  useActionFeedback(state, {
    onSuccess: () => {
      closeModal();
    },
  });

  return (
    <div className="bg-surface-card">
      <DialogTitle sx={{ padding: 0 }} id="alert-dialog-title">
        <div className="flex items-start gap-3 px-4 md:px-6 pb-4 pt-6">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-danger-soft">
            <TriangleAlert className="size-5 text-danger" strokeWidth={2} />
          </span>
          <div>
            <h3 className="text-lg font-extrabold text-ink">
              ¿Eliminar «{category.name}»?
            </h3>
            <p className="mt-0.5 text-[13px] font-normal text-ink-secondary">
              Esta acción no se puede deshacer.
            </p>
          </div>
        </div>
      </DialogTitle>

      <div className="px-4 md:px-6">
        <div className="flex items-start gap-2.5 rounded-md bg-danger-soft p-3 text-[13px] font-semibold text-danger">
          <TriangleAlert className="mt-0.5 size-4 shrink-0" strokeWidth={2} />
          Esta categoría contiene productos que también se eliminarán.
        </div>
      </div>

      <form action={dispatch} noValidate>
        <div className="flex flex-col gap-1.5 px-4 md:px-6 py-5">
          <label htmlFor="password" className="text-[13px] font-bold text-ink">
            Escribe tu contraseña para confirmar
          </label>
          <div className="flex h-11 w-full items-center rounded-sm border border-line-strong bg-surface-card shadow-soft focus-within:border-brand-primary focus-within:shadow-focus">
            <input
              id="password"
              className="h-full w-full bg-transparent px-3 text-sm text-ink outline-none"
              type={showPassword ? "text" : "password"}
              name="password"
              placeholder="Tu contraseña"
              autoComplete="current-password"
            />
            <button
              type="button"
              onClick={handleClickShowPassword}
              aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
              className="cursor-pointer pr-3 text-ink-secondary"
            >
              {showPassword ? <Eye className="size-5" /> : <EyeClosed className="size-5" />}
            </button>
          </div>
        </div>
        <div className="flex gap-3 border-t border-line px-4 md:px-6 py-4">
          <button
            type="button"
            className="h-11 flex-1 cursor-pointer rounded-md border border-line-strong bg-surface-card text-sm font-bold text-ink transition-colors hover:bg-surface-muted"
            onClick={closeModal}
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={isPending}
            className="flex h-11 flex-1 cursor-pointer items-center justify-center rounded-md bg-danger text-sm font-bold text-white transition hover:brightness-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isPending ? <CircularProgress size="20px" sx={{ color: "white" }} /> : "Eliminar categoría"}
          </button>
        </div>
      </form>
    </div>
  );
}

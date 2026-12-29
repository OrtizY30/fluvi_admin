import { useRouter } from "next/navigation";
import React, {
  Dispatch,
  SetStateAction,
  startTransition,
  useActionState,
  useCallback,
} from "react";
import { deleteProduct } from "@/actions/product/delete-product-action";
import { TriangleAlert } from "lucide-react";
import { CircularProgress, DialogTitle } from "@mui/material";
import { Product } from "@/src/schemas";
import { useActionFeedback } from "@/src/hooks/useActionFeedback";

type ConfirmDeleteProductProps = {
  setOpen: Dispatch<SetStateAction<boolean>>;
  product: Product;
};
export default function ConfirmDeleteProduct({
  setOpen,
  product,
}: ConfirmDeleteProductProps) {
  const router = useRouter();

  const closeModal = useCallback(() => {
    setOpen(false);
  }, [setOpen]);

  const deleteProductWithId = deleteProduct.bind(null, product.id);
  const [state, dispatch, isPending] = useActionState(deleteProductWithId, {
    errors: [],
    success: "",
  });

  const handleClick = () => {
    startTransition(() => {
      dispatch();
    });
  };

  useActionFeedback(state, {
    onSuccess: () => {
      closeModal();
      router.refresh();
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
            <h3 className="text-lg font-extrabold text-ink">¿Eliminar «{product.name}»?</h3>
            <p className="mt-0.5 text-[13px] font-normal text-ink-secondary">
              Un producto eliminado no se puede recuperar.
            </p>
          </div>
        </div>
      </DialogTitle>

      <div className="flex gap-3 border-t border-line px-4 md:px-6 py-4">
        <button
          type="button"
          className="h-11 flex-1 cursor-pointer rounded-md border border-line-strong bg-surface-card text-sm font-bold text-ink transition-colors hover:bg-surface-muted"
          onClick={closeModal}
        >
          Cancelar
        </button>
        <button
          type="button"
          onClick={handleClick}
          disabled={isPending}
          className="flex h-11 flex-1 cursor-pointer items-center justify-center rounded-md bg-danger text-sm font-bold text-white transition hover:brightness-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isPending ? <CircularProgress size="16px" sx={{ color: "white" }} /> : "Eliminar producto"}
        </button>
      </div>
    </div>
  );
}

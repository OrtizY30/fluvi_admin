"use client";

import {
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
} from "@mui/material";
import { Trash2 } from "lucide-react";
import { Variant } from "@/src/schemas";
import { deleteVariant } from "@/actions/variant/delete-variant-action";
import { startTransition, useActionState, useState } from "react";
import { useActionFeedback } from "@/src/hooks/useActionFeedback";

type ProductMenuProps = {
  variant: Variant;
};

export default function BtnDeleteVariant({ variant }: ProductMenuProps) {
  const [openConfirm, setOpenConfirm] = useState(false);

  const deleteVariantWithId = deleteVariant.bind(null, variant.id);
  const [state, dispatch, isPending] = useActionState(deleteVariantWithId, {
    errors: [],
    success: "",
  });

  useActionFeedback(state, {
    onError: () => {
      setOpenConfirm(false);
    },
    onSuccess: () => {
      setOpenConfirm(false);
    },
  });

  const handleConfirmDelete = () => {
    startTransition(() => {
      dispatch();
    });
  };

  return (
    <>
      <button
        type="button"
        disabled={isPending}
        onClick={() => setOpenConfirm(true)}
        aria-label="Eliminar"
        title="Eliminar"
        className="inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-sm text-danger transition-colors hover:bg-danger-soft disabled:opacity-40"
      >
        <Trash2 className="size-4" strokeWidth={2} />
      </button>

      <Dialog
        open={openConfirm}
        onClose={() => !isPending && setOpenConfirm(false)}
        slotProps={{ paper: { sx: { borderRadius: "24px", boxShadow: "var(--shadow-overlay)", p: 1 } } }}
        aria-labelledby="confirm-delete-variant-title"
        aria-describedby="confirm-delete-variant-description"
      >
        <DialogTitle id="confirm-delete-variant-title" sx={{ fontWeight: 800 }}>
          Eliminar variante
        </DialogTitle>
        <DialogContent>
          <DialogContentText id="confirm-delete-variant-description">
            ¿Estás seguro de que deseas eliminar la variante &quot;
            {variant.name}&quot;? Esta acción no se puede deshacer.
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button
            onClick={() => setOpenConfirm(false)}
            disabled={isPending}
            color="inherit"
            sx={{ textTransform: "none", fontWeight: 700, borderRadius: "12px" }}
          >
            Cancelar
          </Button>
          <Button
            onClick={handleConfirmDelete}
            disabled={isPending}
            variant="contained"
            color="error"
            disableElevation
            sx={{ textTransform: "none", fontWeight: 700, borderRadius: "12px", bgcolor: "var(--color-danger)" }}
          >
            {isPending ? (
              <CircularProgress size={18} sx={{ color: "white" }} />
            ) : (
              "Eliminar"
            )}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}

"use client";

import IconButton from "@mui/material/IconButton";
import {
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
} from "@mui/material";
import { EllipsisVertical, Trash2 } from "lucide-react";
import { Menu, MenuButton, MenuItem, MenuItems } from "@headlessui/react";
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
      <Menu>
        <MenuButton>
          <IconButton
            disabled={isPending}
            aria-label="options"
            component="span"
          >
            <EllipsisVertical className="size-6" strokeWidth={2} />
          </IconButton>
        </MenuButton>

        <MenuItems
          transition
          anchor="bottom end"
          className="bg-surface-base z-[1400] border border-gray-200 shadow-md rounded-md"
        >
          <MenuItem>
            <div
              className="flex items-center p-4 hover:bg-gray-200 w-full gap-1 cursor-pointer"
              onClick={() => setOpenConfirm(true)}
            >
              <Trash2 className="text-red-600 size-4" />
              <span className="text-red-500 text-xs font-semibold">
                Eliminar
              </span>
            </div>
          </MenuItem>
        </MenuItems>
      </Menu>

      <Dialog
        open={openConfirm}
        onClose={() => !isPending && setOpenConfirm(false)}
        aria-labelledby="confirm-delete-variant-title"
        aria-describedby="confirm-delete-variant-description"
      >
        <DialogTitle id="confirm-delete-variant-title">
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
          >
            Cancelar
          </Button>
          <Button
            onClick={handleConfirmDelete}
            disabled={isPending}
            variant="contained"
            color="error"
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

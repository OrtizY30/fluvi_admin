"use client";

import { iconBtnCls, menuItemDangerCls, menuItemsCls } from "@/components/products/menuStyles";
import { EllipsisVertical, Trash2 } from "lucide-react";
import { Menu, MenuButton, MenuItem, MenuItems } from "@headlessui/react";
import { ModifierGroup } from "@/src/schemas";
import { startTransition, useActionState, useState } from "react";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import { deleteGroup } from "@/actions/modifiersGroup/delete-group-action";
import { useActionFeedback } from "@/src/hooks/useActionFeedback";

type BtnDeleteModifiersGroupProps = {
  modifiersGroups: ModifierGroup;
};

export default function BtnDeleteModifiersGroup({
  modifiersGroups,
}: BtnDeleteModifiersGroupProps) {
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState("");

  const deleteModifiersGroupsWithId = deleteGroup.bind(
    null,
    modifiersGroups.id
  );
  const [state, dispatch, isPending] = useActionState(
    deleteModifiersGroupsWithId,
    {
      errors: [],
      success: "",
    }
  );

  useActionFeedback(state, {
    onSuccess: () => {
      setOpen(false);
      setPassword("");
    },
  });

  // El backend exige verificar la contraseña antes de eliminar un grupo
  const handleDelete = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData();
    formData.set("password", password);
    startTransition(() => {
      dispatch(formData);
    });
  };

  return (
    <Menu>
      <MenuButton disabled={isPending} aria-label={`Más acciones de ${modifiersGroups.name}`} className={iconBtnCls}>
        <EllipsisVertical className="size-5" strokeWidth={2} />
      </MenuButton>

      <MenuItems transition anchor="bottom end" className={menuItemsCls}>
        <MenuItem>
          <button type="button" className={menuItemDangerCls} onClick={() => setOpen(true)}>
            <Trash2 className="size-4" strokeWidth={2} />
            Eliminar grupo
          </button>
        </MenuItem>
      </MenuItems>

      <Dialog
        open={open}
        onClose={() => !isPending && setOpen(false)}
        fullWidth
        maxWidth="xs"
        slotProps={{ paper: { sx: { borderRadius: "24px", boxShadow: "var(--shadow-overlay)" } } }}
      >
        <form onSubmit={handleDelete}>
          <DialogTitle sx={{ fontWeight: 800 }}>¿Eliminar el grupo «{modifiersGroups.name}»?</DialogTitle>
          <DialogContent>
            <p className="mb-3 text-sm text-ink-secondary">
              Se eliminará el grupo y sus modificadores. Escribe tu contraseña para confirmar.
            </p>
            <input
              id={`delete-group-password-${modifiersGroups.id}`}
              type="password"
              autoComplete="current-password"
              className="h-11 w-full rounded-sm border border-line-strong bg-surface-card px-3 text-sm text-ink shadow-soft focus:border-brand-primary focus:shadow-focus focus:outline-none"
              placeholder="Contraseña"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2.5 }}>
            <button type="button" className="h-10 cursor-pointer rounded-md border border-line-strong px-4 text-sm font-bold text-ink hover:bg-surface-muted" onClick={() => setOpen(false)} disabled={isPending}>
              Cancelar
            </button>
            <button type="submit" className="h-10 cursor-pointer rounded-md bg-danger px-4 text-sm font-bold text-white hover:brightness-90 disabled:opacity-50" disabled={isPending || !password}>
              {isPending ? "Eliminando..." : "Eliminar"}
            </button>
          </DialogActions>
        </form>
      </Dialog>
    </Menu>
  );
}

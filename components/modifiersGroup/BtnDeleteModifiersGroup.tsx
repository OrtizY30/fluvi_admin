"use client";

import IconButton from "@mui/material/IconButton";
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
      <MenuButton>
        <IconButton disabled={isPending} aria-label="options" component="span">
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
            onClick={() => setOpen(true)}
          >
            <Trash2 className="text-red-600 size-4" />
            <span className="text-red-500 text-xs font-semibold">Eliminar</span>
          </div>
        </MenuItem>
      </MenuItems>

      <Dialog open={open} onClose={() => !isPending && setOpen(false)} fullWidth maxWidth="xs">
        <form onSubmit={handleDelete}>
          <DialogTitle>Eliminar grupo «{modifiersGroups.name}»</DialogTitle>
          <DialogContent>
            <p className="text-sm text-gray-600 mb-3">
              Se eliminará el grupo y sus modificadores. Escribe tu contraseña para confirmar.
            </p>
            <input
              id={`delete-group-password-${modifiersGroups.id}`}
              type="password"
              autoComplete="current-password"
              className="input w-full"
              placeholder="Contraseña"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </DialogContent>
          <DialogActions>
            <button type="button" className="px-4 py-2 text-sm" onClick={() => setOpen(false)} disabled={isPending}>
              Cancelar
            </button>
            <button type="submit" className="px-4 py-2 text-sm font-semibold text-white bg-red-600 rounded-md disabled:opacity-60" disabled={isPending || !password}>
              {isPending ? "Eliminando..." : "Eliminar"}
            </button>
          </DialogActions>
        </form>
      </Dialog>
    </Menu>
  );
}

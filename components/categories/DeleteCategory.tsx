import * as React from "react";
import { EllipsisVertical, PencilLine, Trash2 } from "lucide-react";
import { Menu, MenuButton, MenuItem, MenuItems } from "@headlessui/react";
import ConfirmDeleteCategory from "./ConfirmDeleteCategory";
import { Dialog, DialogContent } from "@mui/material";
import { Category } from "@/src/schemas";
import MoveCategoryButtons from "./MoveCategoryButton";
import {
  iconBtnCls,
  menuItemCls,
  menuItemDangerCls,
  menuItemsCls,
} from "../products/menuStyles";

/** Menú de 3 puntos de la categoría: renombrar, mover (móvil) y eliminar. */
export default function DeleteCategory({
  category,
  onRename,
}: {
  category: Category;
  onRename?: () => void;
}) {
  const [openDialog, setOpenDialog] = React.useState(false);

  const handleClickOpen = () => {
    setOpenDialog(true);
  };

  const handleClose = () => {
    setOpenDialog(false);
  };

  return (
    <>
      <Menu>
        <MenuButton
          aria-label={`Más acciones de ${category.name}`}
          className={iconBtnCls}
          onClick={(e: React.MouseEvent) => e.stopPropagation()}
        >
          <EllipsisVertical className="size-5" strokeWidth={2} />
        </MenuButton>

        <MenuItems transition anchor="bottom end" className={menuItemsCls}>
          {onRename && (
            <MenuItem>
              <button type="button" className={menuItemCls} onClick={onRename}>
                <PencilLine className="size-4" strokeWidth={2} />
                Cambiar nombre
              </button>
            </MenuItem>
          )}
          <MoveCategoryButtons id={category.id} />
          <MenuItem>
            <button type="button" className={menuItemDangerCls} onClick={handleClickOpen}>
              <Trash2 className="size-4" strokeWidth={2} />
              Eliminar categoría
            </button>
          </MenuItem>
        </MenuItems>
      </Menu>

      <Dialog
        open={openDialog}
        onClose={handleClose}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
        slotProps={{ paper: { sx: { borderRadius: "24px", boxShadow: "var(--shadow-overlay)" } } }}
      >
        <DialogContent dividers={false} sx={{ padding: 0 }} className="w-full max-w-md">
          <ConfirmDeleteCategory category={category} setOpen={setOpenDialog} />
        </DialogContent>
      </Dialog>
    </>
  );
}

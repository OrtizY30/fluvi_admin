import * as React from "react";
import { EllipsisVertical, Pencil, Trash2 } from "lucide-react";
import { Menu, MenuButton, MenuItem, MenuItems } from "@headlessui/react";
import { Dialog, DialogContent } from "@mui/material";
import ConfirmDeleteProduct from "./ConfirmDeleteProduct";
import { Category, Product } from "@/src/schemas";
import MoveProductButtons from "./MoveProductButtons";
import { iconBtnCls, menuItemCls, menuItemDangerCls, menuItemsCls } from "./menuStyles";

type ProductMenuProps = {
  setOpen: () => void;
  product: Product;
  category: Category;
  /** false cuando hay filtros activos: el orden se calcula sobre la lista completa. */
  canMove?: boolean;
};

/**
 * Menú de 3 puntos del producto: editar, mover (móvil) y eliminar.
 * La disponibilidad ya se controla con el switch de la fila (visible también en móvil).
 */
export default function ProductMenu({ setOpen, product, category, canMove = true }: ProductMenuProps) {
  const [openDialog, setOpenDialog] = React.useState(false);

  const handleClickOpen = () => {
    setOpenDialog(true);
  };

  const handleClose = () => {
    setOpenDialog(false);
  };

  const openForm = () => {
    setOpen();
  };

  return (
    <>
      <Menu>
        <MenuButton aria-label={`Más acciones de ${product.name}`} className={iconBtnCls}>
          <EllipsisVertical className="size-5" strokeWidth={2} />
        </MenuButton>

        <MenuItems transition anchor="bottom end" className={menuItemsCls}>
          <MenuItem>
            <button type="button" className={menuItemCls} onClick={openForm}>
              <Pencil className="size-4" strokeWidth={2} />
              Editar producto
            </button>
          </MenuItem>

          {canMove && <MoveProductButtons category={category} id={product.id} />}

          <MenuItem>
            <button type="button" className={menuItemDangerCls} onClick={handleClickOpen}>
              <Trash2 className="size-4" strokeWidth={2} />
              Eliminar producto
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
          <ConfirmDeleteProduct product={product} setOpen={setOpenDialog} />
        </DialogContent>
      </Dialog>
    </>
  );
}

import { Menu, MenuButton, MenuItem, MenuItems } from "@headlessui/react";
import { Clock3, ImageIcon, Link2, MoreHorizontal, Palette, Settings2 } from "lucide-react";
import React, { useState } from "react";
import ModifiersGroupDrawer from "../modifiersGroup/ModifiersGroupDrawer";
import HoraryModal from "../horary/HoraryModal";
import SocialmediaModal from "../sociales/SocialModal";
import Link from "next/link";
import MenuIdentityDrawer from "./MenuIdentityDrawer";
import { menuItemCls, menuItemsCls } from "./menuStyles";

/**
 * "Más opciones" del menú (antes: engranaje sobre la portada).
 * Conserva los accesos a modificadores, horarios, redes, apariencia, portada y logo.
 */
export default function SettingMenu() {
  //   Estado para el Drawer de modificadores
  const [openModifierDrawer, setOpenModifierDrawer] = useState(false);
  //   Estado para controlar el Modal de Horarios
  const [openModalHorary, setOpenModalHorary] = useState(false);
  //   Estado para controlar el Modal de Redes Sociales
  const [openModalSocialMedia, setOpenModalSocialMedia] = useState(false);
  //   Portada y logo
  const [openIdentity, setOpenIdentity] = useState(false);

  return (
    <>
      <Menu>
        <MenuButton
          aria-label="Más opciones del menú"
          title="Más opciones"
          className="inline-flex size-11 cursor-pointer items-center justify-center rounded-md border border-line-strong bg-surface-card text-ink transition-colors hover:bg-surface-muted focus-visible:shadow-focus focus-visible:outline-none"
        >
          <MoreHorizontal className="size-5" strokeWidth={2} />
        </MenuButton>

        <MenuItems transition anchor="bottom end" className={`${menuItemsCls} w-60`}>
          <MenuItem>
            <button type="button" className={menuItemCls} onClick={() => setOpenModifierDrawer(true)}>
              <Settings2 className="size-4" strokeWidth={2} />
              Modificadores
            </button>
          </MenuItem>
          <MenuItem>
            <button type="button" className={menuItemCls} onClick={() => setOpenIdentity(true)}>
              <ImageIcon className="size-4" strokeWidth={2} />
              Portada y logo
            </button>
          </MenuItem>
          <MenuItem>
            <Link href="/admin/setting-theme" className={menuItemCls}>
              <Palette className="size-4" strokeWidth={2} />
              Apariencia del menú
            </Link>
          </MenuItem>
          <MenuItem>
            <button type="button" className={menuItemCls} onClick={() => setOpenModalHorary(true)}>
              <Clock3 className="size-4" strokeWidth={2} />
              Horarios
            </button>
          </MenuItem>
          <MenuItem>
            <button type="button" className={menuItemCls} onClick={() => setOpenModalSocialMedia(true)}>
              <Link2 className="size-4" strokeWidth={2} />
              Redes sociales
            </button>
          </MenuItem>
        </MenuItems>
      </Menu>

      <ModifiersGroupDrawer
        open={openModifierDrawer}
        setOpen={() => setOpenModifierDrawer(false)}
      />

      <MenuIdentityDrawer open={openIdentity} onClose={() => setOpenIdentity(false)} />

      <HoraryModal
        open={openModalHorary}
        setOpen={() => setOpenModalHorary(false)}
      />

      <SocialmediaModal
        open={openModalSocialMedia}
        setOpen={() => setOpenModalSocialMedia(false)}
      />
    </>
  );
}

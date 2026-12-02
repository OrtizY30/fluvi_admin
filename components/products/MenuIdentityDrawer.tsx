"use client";

import { useUserStore } from "@/store/useUserStore";
import ImageProfileUpload from "../profile/ImageProfileUpload";
import LogoProfileUpload from "../profile/LogoProfileUpload";
import { Button, SideDrawer } from "@/components/ui/fluvi";

/**
 * Portada y logo del menú. Antes vivían en la cabecera de /admin/productos;
 * se conservan aquí con los mismos componentes de subida (components/profile).
 */
export default function MenuIdentityDrawer({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const business = useUserStore((state) => state.user?.business);

  return (
    <SideDrawer
      open={open}
      onClose={onClose}
      title="Portada y logo"
      subtitle="Así te reconocen tus clientes al abrir tu menú"
      footer={
        <Button variant="primary" fullWidth onClick={onClose}>
          Listo
        </Button>
      }
    >
      <div className="flex flex-col gap-5">
        <section className="rounded-lg border border-line bg-surface-card p-5">
          <h3 className="text-sm font-bold text-ink">Imagen de portada</h3>
          <p className="mb-3 text-xs text-ink-secondary">Se muestra en la parte superior de tu menú.</p>
          <div className="relative h-44 w-full overflow-hidden rounded-md bg-surface-muted">
            <ImageProfileUpload image={business?.image} />
          </div>
        </section>
        <section className="rounded-lg border border-line bg-surface-card p-5">
          <h3 className="text-sm font-bold text-ink">Logo</h3>
          <p className="mb-3 text-xs text-ink-secondary">Formato cuadrado, idealmente con fondo.</p>
          <LogoProfileUpload image={business?.logo} />
        </section>
      </div>
    </SideDrawer>
  );
}

"use client";
import { createBranch } from "@/actions/branch/create-branch";
import React, { useActionState, useId } from "react";
import { useRouter } from "next/navigation";
import { Branch } from "@/src/schemas";
import { updateBranch } from "@/actions/branch/update-branch";
import { useActionFeedback } from "@/src/hooks/useActionFeedback";
import { Button, SideDrawer, TextField } from "@/components/ui/fluvi";

type StoreFormProps = {
  branch?: Branch;
  open: boolean;
  onClose: () => void;
};
export default function StoreForm({ open, onClose, branch }: StoreFormProps) {
  const isEditMode = !!branch;
  const router = useRouter();
  const formId = useId();
  const updateBranchWithId = updateBranch.bind(null, branch?.id || 0);

  const [state, dispatch, isPending] = useActionState(
    isEditMode ? updateBranchWithId : createBranch,
    {
      errors: [],
      success: "",
      data: {
        name: "",
        address: "",
        phone: "",
      },
    }
  );

  useActionFeedback(state, {
    onSuccess: () => {
      onClose();
      // Las actions revalidan /admin/pedidos y /admin/setting-business, no la ruta
      // actual (/admin/tiendas): refrescamos para ver el cambio.
      router.refresh();
    },
  });

  return (
    <SideDrawer
      open={open}
      onClose={onClose}
      title={isEditMode ? "Editar tienda" : "Nueva tienda"}
      subtitle="Completa la información de la tienda"
      footer={
        <>
          <Button variant="ghost" type="button" onClick={onClose} disabled={isPending}>
            Cancelar
          </Button>
          <Button type="submit" form={formId} loading={isPending} className="ml-auto">
            {isEditMode ? "Guardar cambios" : "Crear tienda"}
          </Button>
        </>
      }
    >
      <form id={formId} action={dispatch} noValidate className="flex flex-col gap-5 rounded-lg border border-line bg-surface-card p-5">
        <TextField
          name="name"
          label="Nombre de la tienda"
          help="Así la verán tus clientes al elegir dónde pedir."
          placeholder="Ej. Sede Centro"
          defaultValue={branch?.name || state.data.name}
        />
        <TextField
          name="address"
          label="Dirección"
          placeholder="Ej. Calle 10 # 5-20"
          defaultValue={branch?.address || state.data.address}
        />
        <TextField
          name="phone"
          label="Teléfono"
          type="tel"
          placeholder="Ej. 300 123 4567"
          defaultValue={branch?.phone || state.data.phone}
        />
        {/* TODO(diseño): el mapa y los toggles por tienda (abierta, domicilios…) del Figma requieren backend. */}
      </form>
    </SideDrawer>
  );
}

"use client";

import { useState } from "react";
import BtnCreateModifierGroup from "./BtnCreateModifierGroup";
import { useModifiersStore } from "@/store/useModifiersStore";
import ModifierGroupsDetails from "./ModifierGroupsDetails";
import { Button, SideDrawer } from "@/components/ui/fluvi";

type ModifiersGroupDrawerProps = {
  open: boolean;
  setOpen: () => void;
};

/** Gestión de grupos de modificadores (SideDrawer a la izquierda: gestionar listas). */
export default function ModifiersGroupDrawer({ open, setOpen }: ModifiersGroupDrawerProps) {
  const [expanded, setExpanded] = useState<Record<number, boolean>>({});
  const { modifierGroups, loading } = useModifiersStore();

  const onClose = () => {
    setOpen();
  };

  const toggleModifiersGroups = (id: number) => {
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const count = modifierGroups.length;

  return (
    <SideDrawer
      open={open}
      onClose={onClose}
      anchor="left"
      title="Modificadores"
      subtitle={`${count} ${count === 1 ? "grupo" : "grupos"} · extras que puedes sumar a tus productos`}
      footer={
        <>
          <Button type="button" variant="secondary" onClick={onClose}>
            Cerrar
          </Button>
          <BtnCreateModifierGroup />
        </>
      }
    >
      {loading && <p className="mb-3 text-sm text-ink-secondary">Cargando modificadores…</p>}

      {count === 0 ? (
        <div className="rounded-lg border border-dashed border-line-strong bg-surface-card px-4 md:px-6 py-7 md:py-10 text-center">
          <p className="text-base font-bold text-ink">Aún no tienes modificadores</p>
          <p className="mt-1 text-sm text-ink-secondary">
            Crea un grupo, por ejemplo «Salsas» o «Adiciones», y agrégale opciones.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {modifierGroups.map((modifiersGroups) => (
            <ModifierGroupsDetails
              key={modifiersGroups.id}
              expanded={expanded[modifiersGroups.id]}
              toggleModifiersGroups={toggleModifiersGroups}
              modifiersGroups={modifiersGroups}
            />
          ))}
        </div>
      )}
    </SideDrawer>
  );
}

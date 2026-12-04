"use client";

import { useId, useState, type ReactNode } from "react";
import { Info, Save, Scale } from "lucide-react";
import {
  createIngredient,
  updateIngredient,
} from "@/actions/inventory/ingredients-actions";
import { toast } from "@/src/lib/toast";
import { FluviToast } from "../ui/FluviToast";
import { Ingredient } from "@/src/schemas";
import { Button, SelectField, SideDrawer, TextField } from "@/components/ui/fluvi";
import { UNIT_OPTIONS } from "./inventory-utils";

type IngredientFormProps = {
  open: boolean;
  setOpen: (open: boolean) => void;
  ingredient?: Ingredient | null; // Null if creating new
};

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4 rounded-lg border border-line bg-surface-card p-5">
      <h3 className="text-[11px] font-bold uppercase tracking-wider text-ink-secondary">{title}</h3>
      {children}
    </section>
  );
}

export default function IngredientForm({
  open,
  setOpen,
  ingredient,
}: IngredientFormProps) {
  const [loading, setLoading] = useState(false);
  const isEditing = !!ingredient;
  const formId = useId();

  const handleSubmit = async (formData: FormData) => {
    setLoading(true);
    try {
      const res = isEditing
        ? await updateIngredient(ingredient.id, formData)
        : await createIngredient(formData);

      if (res.error) {
        toast.error(<FluviToast type="error" msg={res.error} />);
      } else {
        toast.success(
          <FluviToast
            type="success"
            msg={isEditing ? "Insumo actualizado" : "Insumo creado"}
          />,
        );
        setOpen(false);
      }
    } catch {
      toast.error(
        <FluviToast type="error" msg="Error al procesar la solicitud" />,
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <SideDrawer
      open={open}
      onClose={() => setOpen(false)}
      title={isEditing ? "Editar insumo" : "Nuevo insumo"}
      subtitle={
        isEditing
          ? "Modifica los detalles del ingrediente"
          : "Registra un ingrediente en tu despensa"
      }
      footer={
        <>
          <Button variant="ghost" type="button" onClick={() => setOpen(false)} disabled={loading}>
            Cancelar
          </Button>
          <Button
            type="submit"
            form={formId}
            loading={loading}
            icon={<Save className="size-4" />}
            className="ml-auto"
          >
            {loading ? "Procesando..." : isEditing ? "Guardar cambios" : "Crear insumo"}
          </Button>
        </>
      }
    >
      <form id={formId} action={handleSubmit} className="flex flex-col gap-5">
        <Section title="Información básica">
          <TextField
            name="name"
            label="Nombre del insumo"
            placeholder="Ej: Carne de res, Harina, Coca-Cola 350ml"
            required
            defaultValue={ingredient?.name || ""}
          />
          <SelectField
            name="unit"
            label="Unidad de medida"
            required
            defaultValue={ingredient?.unit || "GRAMS"}
          >
            {UNIT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </SelectField>
        </Section>

        <Section title="Control de stock">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <TextField
              name="stock"
              label={isEditing ? "Stock actual (no editable)" : "Stock inicial"}
              type="number"
              step="any"
              required
              readOnly={isEditing}
              defaultValue={ingredient?.stock || 0}
              icon={<Scale className="size-4" />}
              help={isEditing ? "Usa “Registrar compra” o “Reportar merma”." : undefined}
            />
            <TextField
              name="minStock"
              label="Stock mínimo"
              type="number"
              step="any"
              required
              defaultValue={ingredient?.minStock || 0}
              help="Te avisaremos cuando baje de este valor."
            />
          </div>
        </Section>

        <Section title="Costos y vencimiento">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <TextField
              name="averageCost"
              label="Costo promedio"
              type="number"
              step="any"
              required
              prefix="$"
              placeholder="0.00"
              defaultValue={ingredient?.averageCost || 0}
            />
            <TextField
              name="costPrice"
              label="Precio de compra"
              type="number"
              step="any"
              prefix="$"
              placeholder="0.00"
              defaultValue={ingredient?.costPrice || 0}
            />
          </div>
          <TextField
            name="expirationDate"
            label="Fecha de vencimiento"
            type="date"
            defaultValue={
              ingredient?.expirationDate
                ? new Date(ingredient.expirationDate).toISOString().split("T")[0]
                : ""
            }
          />
          <div className="flex gap-3 rounded-md bg-info-soft p-4 text-xs text-info">
            <Info className="size-4 shrink-0" />
            <p>
              El costo unitario y la fecha de vencimiento son fundamentales para el control
              financiero y las alertas de stock.
            </p>
          </div>
        </Section>
      </form>
    </SideDrawer>
  );
}

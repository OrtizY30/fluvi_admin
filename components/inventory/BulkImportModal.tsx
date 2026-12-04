"use client";

import { useState } from "react";
import { FileJson } from "lucide-react";
import { bulkImportIngredients } from "@/actions/inventory/ingredients-actions";
import { toast } from "@/src/lib/toast";
import { FluviToast } from "../ui/FluviToast";
import { Button, TextAreaField } from "@/components/ui/fluvi";
import DialogShell from "./DialogShell";

type BulkImportModalProps = {
  open: boolean;
  onClose: () => void;
};

type ImportResult = { action?: string };

export default function BulkImportModal({ open, onClose }: BulkImportModalProps) {
  const [jsonText, setJsonText] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!jsonText.trim()) {
      toast.error(<FluviToast type="error" msg="Por favor ingresa el texto en formato JSON" />);
      return;
    }

    let parsedData: unknown;
    try {
      parsedData = JSON.parse(jsonText.trim());
    } catch {
      toast.error(<FluviToast type="error" msg="El texto ingresado no tiene un formato JSON válido" />);
      return;
    }

    const ingredientsArray = (Array.isArray(parsedData) ? parsedData : [parsedData]) as Array<
      Record<string, unknown>
    >;

    const invalidItem = ingredientsArray.find(
      (item) => !item || !item.name || typeof item.name !== "string"
    );

    if (invalidItem !== undefined) {
      toast.error(
        <FluviToast
          type="error"
          msg="Cada insumo debe tener un 'name' válido de tipo texto"
        />
      );
      return;
    }

    setLoading(true);
    try {
      const res = await bulkImportIngredients(ingredientsArray);
      if (res.error) {
        toast.error(<FluviToast type="error" msg={res.error} />);
      } else {
        const results: ImportResult[] = Array.isArray(res.results) ? res.results : [];
        const createdCount = results.filter((r) => r.action === "created").length;
        const updatedCount = results.filter((r) => r.action === "updated").length;
        toast.success(
          <FluviToast
            type="success"
            msg={`Importación exitosa: ${createdCount} creados, ${updatedCount} recargados.`}
          />
        );
        setJsonText("");
        onClose();
      }
    } catch {
      toast.error(<FluviToast type="error" msg="Error al importar los insumos" />);
    } finally {
      setLoading(false);
    }
  };

  const loadExample = () => {
    const example = [
      { "name": "Pan de Hamburguesa Bimbo", "stock": 20, "minStock": 5, "averageCost": 1200, "unit": "UNITS" },
      { "name": "Carne de Res 150g", "stock": 20, "minStock": 5, "averageCost": 3500, "unit": "UNITS" }
    ];
    setJsonText(JSON.stringify(example, null, 2));
  };

  return (
    <DialogShell
      open={open}
      onClose={onClose}
      disableClose={loading}
      width={600}
      icon={<FileJson className="size-5" />}
      title="Importar o recargar insumos (JSON)"
      description={
        <>
          Pega una lista de insumos en formato JSON. Si el nombre coincide con un insumo existente,{" "}
          <strong className="text-ink">se sumará al stock actual</strong> y se recalculará su costo
          promedio ponderado. Si no existe, <strong className="text-ink">se creará</strong> como nuevo.
        </>
      }
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={loading}>
            Cancelar
          </Button>
          <Button onClick={handleSubmit} loading={loading}>
            {loading ? "Procesando..." : "Procesar importación"}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-3">
        <button
          type="button"
          onClick={loadExample}
          className="self-start text-[13px] font-bold text-brand-primary hover:underline"
        >
          Cargar ejemplo estructurado
        </button>
        <TextAreaField
          aria-label="Insumos en JSON"
          rows={10}
          className="[&_textarea]:font-mono [&_textarea]:text-[13px]"
          placeholder={'[\n  { "name": "Insumo Ejemplo", "stock": 20, "minStock": 5, "averageCost": 1500, "unit": "UNITS" }\n]'}
          value={jsonText}
          onChange={(e) => setJsonText(e.target.value)}
        />
      </div>
    </DialogShell>
  );
}

"use client";

import { useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Typography,
} from "@mui/material";
import { X } from "lucide-react";
import { bulkImportIngredients } from "@/actions/inventory/ingredients-actions";
import { toast } from "react-toastify";
import { FluviToast } from "../ui/FluviToast";

type BulkImportModalProps = {
  open: boolean;
  onClose: () => void;
};

export default function BulkImportModal({ open, onClose }: BulkImportModalProps) {
  const [jsonText, setJsonText] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!jsonText.trim()) {
      toast.error(<FluviToast type="error" msg="Por favor ingresa el texto en formato JSON" />);
      return;
    }

    let parsedData: any;
    try {
      parsedData = JSON.parse(jsonText.trim());
    } catch (err) {
      toast.error(<FluviToast type="error" msg="El texto ingresado no tiene un formato JSON válido" />);
      return;
    }

    let ingredientsArray = Array.isArray(parsedData) ? parsedData : [parsedData];

    const invalidItem = ingredientsArray.find(
      (item: any) => !item.name || typeof item.name !== "string"
    );

    if (invalidItem) {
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
        const createdCount = res.results?.filter((r: any) => r.action === "created").length || 0;
        const updatedCount = res.results?.filter((r: any) => r.action === "updated").length || 0;
        toast.success(
          <FluviToast
            type="success"
            msg={`Importación exitosa: ${createdCount} creados, ${updatedCount} recargados.`}
          />
        );
        setJsonText("");
        onClose();
      }
    } catch (err) {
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
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      PaperProps={{ sx: { borderRadius: "24px", p: 1 } }}
    >
      <DialogTitle className="flex justify-between items-center pb-2">
        <Typography variant="h6" className="font-black text-gray-800">
          Importar / Recargar Insumos (JSON)
        </Typography>
        <Button
          onClick={onClose}
          size="small"
          sx={{
            minWidth: "auto",
            p: 1,
            borderRadius: "50%",
            color: "gray.400",
          }}
        >
          <X size={20} />
        </Button>
      </DialogTitle>

      <DialogContent>
        <div className="flex flex-col gap-4 pt-2">
          <Typography className="text-xs text-gray-500 leading-relaxed">
            Pega una lista de insumos en formato JSON. Si el nombre coincide con un insumo existente, **se sumará al stock actual** (recarga) y se recalculará su costo promedio ponderado. Si no existe, **se creará** como nuevo.
          </Typography>

          <Button
            variant="text"
            size="small"
            onClick={loadExample}
            sx={{
              alignSelf: "flex-start",
              textTransform: "none",
              fontWeight: "bold",
              fontSize: "12px",
              color: "brand.primary",
              p: 0,
              "&:hover": { bgcolor: "transparent", textDecoration: "underline" }
            }}
          >
            Cargar ejemplo estructurado
          </Button>

          <TextField
            multiline
            rows={10}
            fullWidth
            placeholder='[\n  { "name": "Insumo Ejemplo", "stock": 20, "minStock": 5, "averageCost": 1500, "unit": "UNITS" }\n]'
            value={jsonText}
            onChange={(e) => setJsonText(e.target.value)}
            InputProps={{
              sx: {
                borderRadius: "14px",
                fontFamily: "monospace",
                fontSize: "13px",
                bgcolor: "gray.50",
              },
            }}
          />
        </div>
      </DialogContent>

      <DialogActions className="p-6 gap-3">
        <Button
          fullWidth
          onClick={onClose}
          sx={{
            borderRadius: "14px",
            py: 1.5,
            textTransform: "none",
            fontWeight: "bold",
            color: "gray.500",
          }}
        >
          Cancelar
        </Button>
        <Button
          fullWidth
          onClick={handleSubmit}
          variant="contained"
          disabled={loading}
          sx={{
            borderRadius: "14px",
            py: 1.5,
            bgcolor: "brand.primary",
            textTransform: "none",
            fontWeight: "bold",
            "&:hover": { bgcolor: "brand.hover" },
            boxShadow: "0 8px 20px -6px rgba(226, 10, 51, 0.45)",
          }}
        >
          {loading ? "Procesando..." : "Procesar Importación"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

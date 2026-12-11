"use client";

import { Ingredient, RecipeItem } from "@/src/schemas";
import {
  TextField as MuiTextField,
  Autocomplete,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  CircularProgress,
} from "@mui/material";
import { Trash2, Plus, Scale, ClipboardList } from "lucide-react";
import { useState, useEffect } from "react";
import { getIngredients } from "@/actions/inventory/ingredients-actions";
import {
  addIngredientToRecipe,
  deleteRecipeItem,
} from "@/actions/inventory/recipes-actions";
import { toast } from "@/src/lib/toast";
import { FluviToast } from "../ui/FluviToast";
import { Button, TextField, cn } from "@/components/ui/fluvi";
import { useCanOperate } from "@/store/usePlanStore";

type RecipeManagerProps = {
  productId?: number;
  variantId?: number;
  modifierId?: number;
  initialRecipe?: RecipeItem[];
  productPrice?: number;
  /** Versión compacta para usar dentro de una fila de variante/modificador. */
  compact?: boolean;
};

// Estilo del Autocomplete de MUI alineado con el TextField del kit Fluvi.
const autocompleteSx = {
  "& .MuiOutlinedInput-root": {
    borderRadius: "8px",
    bgcolor: "var(--color-surface-card)",
    minHeight: 44,
    fontSize: 14,
    fontFamily: "inherit",
    "& fieldset": { borderColor: "var(--color-line-strong)" },
    "&:hover fieldset": { borderColor: "var(--color-line-strong)" },
    "&.Mui-focused fieldset": { borderColor: "var(--color-brand-primary)", borderWidth: 1 },
  },
};

function RecipeManagerInner({
  productId,
  variantId,
  modifierId,
  initialRecipe = [],
  productPrice = 0,
  compact = false,
}: RecipeManagerProps) {
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [recipeItems, setRecipeItems] = useState<RecipeItem[]>(initialRecipe);
  const [selectedIngredientId, setSelectedIngredientId] = useState<string>("");
  const [quantity, setQuantity] = useState<number>(0);
  const [loading, setLoading] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<RecipeItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    async function loadIngredients() {
      const data = await getIngredients();
      setIngredients(data);
    }
    loadIngredients();
  }, []);

  const handleAdd = async () => {
    if (!selectedIngredientId || quantity <= 0) {
      toast.error(
        <FluviToast
          type="error"
          msg="Selecciona un insumo y cantidad válida"
        />,
      );
      return;
    }

    setLoading(true);
    try {
      const res = await addIngredientToRecipe({
        ingredientId: parseInt(selectedIngredientId),
        quantity,
        productId,
        variantId,
        modifierId,
      });

      if (res.error) {
        toast.error(<FluviToast type="error" msg={res.error} />);
      } else {
        toast.success(
          <FluviToast type="success" msg="Ingrediente añadido a la receta" />,
        );
        // El backend devuelve el nuevo item con la relación 'ingredient' cargada
        setRecipeItems([...recipeItems, res]);
        setSelectedIngredientId("");
        setQuantity(0);
      }
    } catch {
      toast.error(<FluviToast type="error" msg="Error al guardar receta" />);
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!itemToDelete) return;
    setDeleting(true);
    try {
      const res = await deleteRecipeItem(itemToDelete.id);
      if (res?.error) {
        toast.error(<FluviToast type="error" msg={res.error} />);
        return;
      }
      setRecipeItems((prev) =>
        prev.filter((item) => item.id !== itemToDelete.id)
      );
      toast.success(<FluviToast type="success" msg="Removido de la receta" />);
      setItemToDelete(null);
    } catch {
      toast.error(<FluviToast type="error" msg="Error al eliminar" />);
    } finally {
      setDeleting(false);
    }
  };

  const selectedIngredient = ingredients.find(
    (i) => i.id.toString() === selectedIngredientId,
  );
  const totalCost = recipeItems.reduce(
    (acc, item) => acc + item.quantity * (item.ingredient?.averageCost || 0),
    0,
  );
  const margin = productPrice > 0 ? ((productPrice - totalCost) / productPrice) * 100 : 0;

  return (
    <div className="flex flex-col gap-4">
      {/* Encabezado */}
      <div className="flex items-start gap-3">
        <span
          className={cn(
            "flex shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand-primary",
            compact ? "size-8" : "size-10",
          )}
        >
          <ClipboardList className={compact ? "size-4" : "size-5"} strokeWidth={2} />
        </span>
        <div>
          <h3 className={cn("font-bold text-ink", compact ? "text-[13px]" : "text-sm")}>
            Receta y costeo
          </h3>
          <p className="text-xs text-ink-secondary">
            Vincula insumos para descontar stock y conocer el costo por plato.
          </p>
        </div>
      </div>

      {/* Agregar insumo */}
      <div className="flex flex-col gap-3 rounded-md border border-dashed border-line-strong bg-surface-page p-3 sm:flex-row sm:items-end">
        <div className="flex w-full flex-col gap-1.5 sm:flex-1">
          <span className="text-[13px] font-bold text-ink">Insumo</span>
          <Autocomplete
            size="small"
            options={ingredients}
            getOptionLabel={(option) => `${option.name} (${option.unit})`}
            value={selectedIngredient || null}
            onChange={(_, newValue) => {
              setSelectedIngredientId(newValue ? newValue.id.toString() : "");
            }}
            noOptionsText="No encontramos ese insumo"
            renderInput={(params) => (
              <MuiTextField
                {...params}
                placeholder="Ej: Carne, pan, salsa…"
                sx={autocompleteSx}
              />
            )}
          />
        </div>

        <TextField
          type="number"
          inputMode="decimal"
          label="Cantidad"
          placeholder="0"
          min={0}
          value={quantity || ""}
          onChange={(e) => setQuantity(parseFloat(e.target.value))}
          className="sm:w-36"
        />

        <Button
          type="button"
          variant="secondary"
          onClick={handleAdd}
          loading={loading}
          disabled={!selectedIngredientId || !quantity}
          icon={<Plus className="size-4" strokeWidth={2.5} />}
          className="shrink-0"
        >
          Añadir
        </Button>
      </div>
      {selectedIngredient && (
        <p className="-mt-2 text-xs text-ink-secondary">
          Unidad del insumo: <span className="font-bold">{selectedIngredient.unit}</span>
        </p>
      )}

      {/* Insumos vinculados */}
      <div className="flex flex-col gap-2">
        <p className="text-xs font-bold text-ink-secondary">
          Insumos vinculados ({recipeItems.length})
        </p>

        {recipeItems.length > 0 ? (
          <ul className="overflow-hidden rounded-md border border-line bg-surface-card">
            {recipeItems.map((item) => (
              <li
                key={item.id}
                className="flex items-center gap-3 border-b border-line px-3 py-2.5 last:border-b-0"
              >
                <span className="flex size-8 shrink-0 items-center justify-center rounded-sm bg-surface-muted text-ink-secondary">
                  <Scale className="size-4" strokeWidth={2} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-bold text-ink">
                    {item.ingredient?.name || `Insumo ID: ${item.ingredientId}`}
                  </p>
                  <p className="text-xs text-ink-secondary">
                    {item.quantity} {item.ingredient?.unit || ""} · Costo aprox. $
                    {(item.quantity * (item.ingredient?.averageCost || 0)).toFixed(2)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setItemToDelete(item)}
                  aria-label="Quitar de la receta"
                  title="Quitar de la receta"
                  className="inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-sm text-danger transition-colors hover:bg-danger-soft"
                >
                  <Trash2 className="size-4" strokeWidth={2} />
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-md border border-dashed border-line-strong px-4 py-5 text-center text-[13px] text-ink-secondary">
            Aún no hay insumos vinculados. Añade los ingredientes arriba para controlar costos.
          </p>
        )}
      </div>

      {recipeItems.length > 0 && (
        <div className="flex flex-col gap-3 border-t border-line pt-3">
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-semibold text-ink-secondary">Costo de producción</span>
            <span className="text-lg font-extrabold text-ink">${totalCost.toFixed(2)}</span>
          </div>

          {productPrice > 0 && (
            <div
              className={cn(
                "flex items-center justify-between rounded-md p-3",
                margin > 0 ? "bg-success-soft text-success" : "bg-danger-soft text-danger",
              )}
            >
              <div>
                <p className="text-[13px] font-bold">Margen de utilidad</p>
                <p className="text-xs opacity-80">Sobre el precio de venta ${productPrice}</p>
              </div>
              <div className="text-right">
                <p className="text-xl font-extrabold">{margin.toFixed(1)}%</p>
                <p className="text-xs font-bold">{margin > 0 ? "Rentable" : "Sin margen"}</p>
              </div>
            </div>
          )}
        </div>
      )}

      <Dialog
        open={Boolean(itemToDelete)}
        onClose={() => !deleting && setItemToDelete(null)}
        aria-labelledby="confirm-delete-recipe-title"
        aria-describedby="confirm-delete-recipe-description"
        slotProps={{ paper: { sx: { borderRadius: "24px", boxShadow: "var(--shadow-overlay)", p: 1 } } }}
      >
        <DialogTitle id="confirm-delete-recipe-title" sx={{ fontWeight: 800 }}>
          Quitar insumo de la receta
        </DialogTitle>
        <DialogContent>
          <DialogContentText id="confirm-delete-recipe-description">
            ¿Quieres quitar &quot;
            {itemToDelete?.ingredient?.name ||
              `Insumo ID: ${itemToDelete?.ingredientId}`}
            &quot; de esta receta?
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <button
            type="button"
            onClick={() => setItemToDelete(null)}
            disabled={deleting}
            className="h-10 cursor-pointer rounded-md border border-line-strong px-4 text-sm font-bold text-ink hover:bg-surface-muted disabled:opacity-50"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={handleConfirmDelete}
            disabled={deleting}
            className="flex h-10 min-w-24 cursor-pointer items-center justify-center rounded-md bg-danger px-4 text-sm font-bold text-white hover:brightness-90 disabled:opacity-50"
          >
            {deleting ? <CircularProgress size={18} sx={{ color: "white" }} /> : "Quitar"}
          </button>
        </DialogActions>
      </Dialog>
    </div>
  );
}

/** Recetas y costeo solo con pedidos en línea: el inventario se descuenta con los pedidos de Fluvi. */
export default function RecipeManager(props: RecipeManagerProps) {
  const canOperate = useCanOperate();
  if (!canOperate) return null;
  return <RecipeManagerInner {...props} />;
}

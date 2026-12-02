import { updateModifier } from "@/actions/modifier/update-modifier-action";
import { Modifier } from "@/src/schemas";
import React, {
  startTransition,
  useActionState,
  useCallback,
  useRef,
  useState,
} from "react";
import BtnDeleteModifier from "./BtnDeleteModifier";
import { TextField } from "@/components/ui/fluvi";
import { OptionRow } from "../OptionGroupCard";
import { formatCurrency } from "@/src/utils";
import { useUserStore } from "@/store/useUserStore";
import RecipeManager from "../../inventory/RecipeManager";
import { useActionFeedback } from "@/src/hooks/useActionFeedback";
import { useModifiersStore } from "@/store/useModifiersStore";

export default function ModifierDetailsDrawer({
  modifier,
}: {
  modifier: Modifier;
}) {
  const [formData, setFormData] = useState({
    name: modifier.name || "",
    price: modifier.price ?? "",
  });

  const [expanded, setExpanded] = useState(false);
  const price = typeof formData.price === "number" ? formData.price : null;
  const country = useUserStore((state) => state.user?.country) || "";

  const debounceRef = useRef<NodeJS.Timeout | null>(null);
  const pendingPatchRef = useRef<Partial<Modifier> | null>(null);

  const [state, dispatch] = useActionState(
    updateModifier.bind(null, modifier.id),
    { errors: [], success: "" }, // 👈 estado inicial
  );

  useActionFeedback(state, {
    onSuccess: () => {
      const patch = pendingPatchRef.current;
      if (!patch) return;
      const { modifierGroups, setModifiersGroups } =
        useModifiersStore.getState();
      setModifiersGroups(
        modifierGroups.map((group) => ({
          ...group,
          modifiers: group.modifiers.map((item) =>
            item.id === modifier.id ? { ...item, ...patch } : item
          ),
        }))
      );
    },
  });

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const { name, value } = e.target;

      let parsedValue: string | number | null = value;

      if (name === "price") {
        parsedValue = value === "" ? "" : Number(value);
      }

      // actualizar el formData local
      setFormData((prev) => ({
        ...prev,
        [name]: parsedValue,
      }));

      // limpiar debounce previo
      if (debounceRef.current) clearTimeout(debounceRef.current);

      // disparar el update al backend con el campo cambiado
      debounceRef.current = setTimeout(() => {
        startTransition(() => {
          if (name === "name" && value.trim() === "") {
            return;
          }
          const patch = {
            [name]: parsedValue === "" ? null : parsedValue,
          } as Partial<Modifier>;
          pendingPatchRef.current = patch;
          dispatch(patch);
        });
      }, 2000);
    },
    [dispatch],
  );

  return (
    <OptionRow
      name={formData.name || "Opción sin nombre"}
      price={price ? `+${formatCurrency(price, country)}` : "Sin costo"}
      editing={expanded}
      onEdit={() => setExpanded(!expanded)}
      deleteSlot={<BtnDeleteModifier modifier={modifier} />}
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_140px]">
        <TextField
          name="name"
          label="Nombre de la opción"
          placeholder="Ej: Queso extra"
          value={formData.name}
          onChange={handleChange}
        />
        <TextField
          type="number"
          inputMode="decimal"
          step="0.01"
          name="price"
          label="Precio adicional"
          prefix="$"
          value={formData.price ?? ""}
          onChange={handleChange}
        />
      </div>
      <RecipeManager modifierId={modifier.id} initialRecipe={modifier.recipeItems} compact />
    </OptionRow>
  );
}

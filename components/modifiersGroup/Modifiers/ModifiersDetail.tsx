"use client";

import { toggleModifierGroup } from "@/actions/product/toggle-modifiers-product";
import { ModifierGroup, Product } from "@/src/schemas";
import React, {
  useActionState,
  useEffect,
  useRef,
  startTransition,
  useState,
} from "react";
import { useActionFeedback } from "@/src/hooks/useActionFeedback";
import { useCategoriesStore } from "@/store/useCategoriesStore";

type Props = {
  modifiersGroup: ModifierGroup;
  product: Product;
};

type ActionStateType = {
  errors: string[];
  success: string;
};

export default function ModifiersDetail({ modifiersGroup, product }: Props) {
  const relation = product.modifiers.some(
    (group) => group.modifierGroup.id === modifiersGroup.id
  );
  const [isChecked, setIsChecked] = useState(relation);
  const previousCheckedRef = useRef(relation);
  const nextCheckedRef = useRef(relation);

  useEffect(() => {
    setIsChecked(relation);
    previousCheckedRef.current = relation;
    nextCheckedRef.current = relation;
  }, [relation]);

  // bindear la acción con productId
  const addModifiersProductWrapper = async (
    state: ActionStateType,
    modifierGroupId: number
  ) => {
    return toggleModifierGroup(product.id, modifierGroupId, state);
  };

  const [state, dispatch, isPending] = useActionState(
    addModifiersProductWrapper,
    {
      errors: [],
      success: "",
    }
  );

  const handleChange = (checked: boolean) => {
    if (isPending) return;
    previousCheckedRef.current = isChecked;
    nextCheckedRef.current = checked;
    setIsChecked(checked);
    startTransition(() => {
      dispatch(modifiersGroup.id); // ejecuta server action con el id del grupo
    });
  };

  useActionFeedback(state, {
    onError: () => {
      setIsChecked(previousCheckedRef.current);
    },
    onSuccess: () => {
      const checked = nextCheckedRef.current;
      const currentCategories = useCategoriesStore.getState().categories;
      if (!currentCategories) return;

      useCategoriesStore.getState().setCategories(
        currentCategories.map((category) => ({
          ...category,
          products: category.products.map((item) => {
            if (item.id !== product.id) return item;
            const exists = item.modifiers.some(
              (m) => m.modifierGroup.id === modifiersGroup.id
            );
            if (checked && !exists) {
              return {
                ...item,
                modifiers: [
                  ...item.modifiers,
                  {
                    modifierGroup: {
                      id: modifiersGroup.id,
                      name: modifiersGroup.name,
                      required: modifiersGroup.required,
                      position: 0,
                      maxSelections: Number.isFinite(modifiersGroup.maxSelections)
                        ? modifiersGroup.maxSelections
                        : 1,
                      modifiers: modifiersGroup.modifiers,
                    },
                  },
                ],
              };
            }
            if (!checked && exists) {
              return {
                ...item,
                modifiers: item.modifiers.filter(
                  (m) => m.modifierGroup.id !== modifiersGroup.id
                ),
              };
            }
            return item;
          }),
        }))
      );
    },
  });

  const optionsCount = modifiersGroup.modifiers.length;
  return (
    <label
      className={`flex cursor-pointer items-center gap-3 border-b border-line px-3 py-2.5 last:border-b-0 hover:bg-surface-page ${
        isPending ? "opacity-50" : ""
      }`}
    >
      <input
        className="size-4 shrink-0 cursor-pointer accent-brand-primary"
        title={`Elige ${modifiersGroup.name}`}
        type="checkbox"
        name="modifiers"
        value={modifiersGroup.id}
        checked={isChecked}
        disabled={isPending}
        onChange={(e) => handleChange(e.target.checked)}
      />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[13px] font-bold text-ink">{modifiersGroup.name}</span>
        <span className="block truncate text-xs text-ink-secondary">
          {optionsCount} {optionsCount === 1 ? "opción" : "opciones"} ·{" "}
          {modifiersGroup.required ? "Obligatorio" : "Opcional"}
        </span>
      </span>
    </label>
  );
}

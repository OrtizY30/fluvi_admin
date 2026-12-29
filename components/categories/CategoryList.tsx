"use client";
import React, {
  startTransition,
  useActionState,
  useEffect,
  useState,
  useCallback,
} from "react";
import {
  arrayMove,
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { DndContext, type DragEndEvent } from "@dnd-kit/core";
import { Category } from "@/src/schemas";
import { UtensilsCrossed } from "lucide-react";
import BtnNewCategory from "./BtnNewCategory";
import type { CategoryStats } from "./SortableCategory";
import { updateCategoryOrder } from "@/actions/category/order-categories-action";
import dynamic from "next/dynamic";
import { useActionFeedback } from "@/src/hooks/useActionFeedback";

// Import dinámico para evitar hydration issues de dnd-kit/MUI
const SortableCategory = dynamic(
  () => import("./SortableCategory").then((m) => m.SortableCategory),
  { ssr: false }
);

export default function CategoryList({
  categories,
  stats,
  dragDisabled = false,
}: {
  categories: Category[];
  /** Conteos en vivo por categoría (total / ocultos), calculados en cliente. */
  stats?: Record<number, CategoryStats>;
  /** Con filtros o búsqueda activos no se puede reordenar (el orden se calcula sobre la lista completa). */
  dragDisabled?: boolean;
}) {
  const [expanded, setExpanded] = useState<Record<number, boolean>>({});
  const [items, setItems] = useState<Category[]>(categories);

  // si las categorías vienen del server y pueden cambiar, sincroniza:
  useEffect(() => setItems(categories), [categories]);

  // server action state
  const [state, dispatch] = useActionState(updateCategoryOrder, {
    errors: [],
    success: "",
  });

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event;
      if (!over) return;
      if (active.id === over.id) return;

      // calcula usando el estado actual (fuera del updater)
      const oldIndex = items.findIndex((it) => it.id === active.id);
      const newIndex = items.findIndex((it) => it.id === over.id);
      if (oldIndex === -1 || newIndex === -1 || oldIndex === newIndex) return;

      const newItems = arrayMove(items, oldIndex, newIndex);
      setItems(newItems);

      const order = newItems.map((it, index) => ({
        id: it.id,
        position: index,
      }));

      // 💡 Defer: no llames dispatch dentro del updater; hazlo en el próximo tick
      setTimeout(() => {
        startTransition(() => {
          dispatch(order);
        });
      }, 0);
    },
    [items, dispatch]
  );

  // Las categorías arrancan abiertas (Figma: pantalla 02).
  const toggleCategory = (id: number) => {
    setExpanded((prev) => ({ ...prev, [id]: prev[id] === false }));
  };

  useActionFeedback(state);

  return items.length ? (
    <DndContext onDragEnd={handleDragEnd}>
      <SortableContext
        items={items.map((c) => c.id)}
        strategy={verticalListSortingStrategy}
      >
        <div className="flex flex-col gap-3">
          {items.map((category) => (
            <SortableCategory
              key={category.id}
              category={category}
              expanded={expanded[category.id] !== false}
              toggleCategory={toggleCategory}
              stats={stats?.[category.id]}
              dragDisabled={dragDisabled}
            />
          ))}
        </div>
      </SortableContext>
    </DndContext>
  ) : (
    <div className="flex flex-col items-center justify-center gap-4 rounded-lg border border-line bg-surface-card px-4 md:px-6 py-7 md:py-14 text-center">
      <span className="flex size-14 items-center justify-center rounded-full bg-brand-soft text-brand-primary">
        <UtensilsCrossed className="size-6" strokeWidth={2} />
      </span>
      <div>
        <p className="text-lg font-extrabold text-ink">Agrega tu primera categoría para empezar tu menú</p>
        <p className="mt-1 text-sm text-ink-secondary">
          Por ejemplo: Entradas, Hamburguesas o Bebidas. Luego le sumas productos.
        </p>
      </div>
      <BtnNewCategory variant="primary" />
    </div>
  );
}

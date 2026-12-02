"use client";

import {
  arrayMove,
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { ChevronDown, GripVertical } from "lucide-react";
import InputCategory from "../categories/InputCategory";
import BtnNewProduct from "../products/BtnNewProduct";
import { Category, Product } from "@/src/schemas";
import DeleteCategory from "./DeleteCategory";
import {
  startTransition,
  useActionState,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { DndContext, DragEndEvent } from "@dnd-kit/core";
import { updateProductOrder } from "@/actions/product/order-products";
import dynamic from "next/dynamic";
import BtnNewProductText from "../products/BtnNewProductText";
import { useActionFeedback } from "@/src/hooks/useActionFeedback";
import { cn } from "@/components/ui/fluvi";

// Import dinámico para evitar hydration issues de dnd-kit
const SortableProduct = dynamic(() => import("../products/SortableProduct"), {
  ssr: false,
});

export type CategoryStats = { total: number; hidden: number };

/**
 * Card acordeón de categoría (Figma: "Anatomía del acordeón").
 * Handle de arrastre · chevron · nombre editable · pill de productos · "+ Producto" · menú.
 */
export function SortableCategory({
  category,
  expanded,
  toggleCategory,
  stats,
  dragDisabled = false,
}: {
  category: Category;
  expanded: boolean;
  toggleCategory: (id: number) => void;
  stats?: CategoryStats;
  dragDisabled?: boolean;
}) {
  const [items, setItems] = useState<Product[]>(category.products);
  const nameRef = useRef<HTMLInputElement>(null);
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: category.id, disabled: dragDisabled });

  // si las categorías vienen del server y pueden cambiar, sincroniza:
  useEffect(() => setItems(category.products), [category.products]);

  // server action state
  const [state, dispatch] = useActionState(updateProductOrder, {
    errors: [],
    success: "",
  });

  useActionFeedback(state);

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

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

  const total = stats?.total ?? category.products.length;
  const hidden = stats?.hidden ?? category.products.filter((p) => !p.isAvailable).length;
  const panelId = `category-panel-${category.id}`;

  const handleRename = () => {
    if (!expanded) toggleCategory(category.id);
    // espera a que el menú se cierre antes de enfocar
    setTimeout(() => {
      nameRef.current?.focus();
      nameRef.current?.select();
    }, 50);
  };

  return (
    <section
      ref={setNodeRef}
      style={style}
      className={cn(
        "overflow-hidden rounded-lg border border-line bg-surface-card shadow-soft",
        isDragging && "relative z-20 shadow-overlay",
      )}
    >
      {/* Encabezado */}
      <div className="flex min-h-[60px] items-center gap-2 px-3 py-2.5 md:gap-3 md:px-4">
        {!dragDisabled && (
          <button
            type="button"
            aria-label={`Arrastrar categoría ${category.name}`}
            className="hidden cursor-grab touch-none text-ink-disabled hover:text-ink-secondary active:cursor-grabbing md:flex"
            {...attributes}
            {...listeners}
          >
            <GripVertical className="size-5" strokeWidth={2} />
          </button>
        )}

        <button
          type="button"
          onClick={() => toggleCategory(category.id)}
          aria-expanded={expanded}
          aria-controls={panelId}
          aria-label={expanded ? "Contraer categoría" : "Expandir categoría"}
          className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-sm text-ink-secondary hover:bg-surface-muted hover:text-ink"
        >
          <ChevronDown
            className={cn("size-5 transition-transform", !expanded && "-rotate-90")}
            strokeWidth={2}
          />
        </button>

        <div className="flex min-w-0 flex-1 flex-col gap-1 md:flex-row md:items-center md:gap-3">
          <div className="min-w-0 md:max-w-[50%] md:flex-initial">
            <InputCategory category={category} inputRef={nameRef} />
          </div>
          <div className="flex items-center gap-1.5 px-1.5 text-xs md:px-0">
            <span className="whitespace-nowrap rounded-full bg-surface-muted px-2 py-0.5 font-bold text-ink-secondary">
              {total} {total === 1 ? "producto" : "productos"}
            </span>
            {hidden > 0 && (
              <span className="whitespace-nowrap font-bold text-warning">
                · {hidden} {hidden === 1 ? "oculto" : "ocultos"}
              </span>
            )}
          </div>
        </div>

        {/* TODO(diseño): requiere backend — switch "Visible" por categoría (la API no expone visibilidad de categorías). */}
        <div className="flex shrink-0 items-center gap-1.5">
          <BtnNewProduct category={category} />
          <DeleteCategory category={category} onRename={handleRename} />
        </div>
      </div>

      {/* Contenido */}
      {expanded && (
        <div id={panelId}>
          {items.length ? (
            <DndContext onDragEnd={handleDragEnd}>
              <SortableContext
                items={items.map((c) => c.id)}
                strategy={verticalListSortingStrategy}
              >
                {items.map((product) => (
                  <SortableProduct
                    category={category}
                    key={product.id}
                    product={product}
                    dragDisabled={dragDisabled}
                  />
                ))}
              </SortableContext>
            </DndContext>
          ) : (
            <p className="border-t border-line px-5 py-5 text-center text-[13px] text-ink-secondary">
              {dragDisabled
                ? "Ningún producto de esta categoría coincide con el filtro."
                : "Esta categoría aún no tiene productos."}
            </p>
          )}

          <BtnNewProductText category={category} />
        </div>
      )}
    </section>
  );
}

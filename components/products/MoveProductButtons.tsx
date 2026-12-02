"use client";

import { updateProductOrder } from "@/actions/product/order-products";
import { MenuItem } from "@headlessui/react";
import { arrayMove } from "@dnd-kit/sortable";
import { startTransition, useActionState, useEffect, useState } from "react";
import { ArrowDown, ArrowUp } from "lucide-react";
import { Category } from "@/src/schemas";
import { useActionFeedback } from "@/src/hooks/useActionFeedback";
import { menuItemCls } from "./menuStyles";
// import { updateProductOrder } from "@/app/admin/productos/actions"; // ajusta esta ruta a donde tengas tu server action

type Props = {
  id: number;
  category: Category;
};

export default function MoveProductButtons({ id, category }: Props) {
  //   if (!category) return null;
  const [products, setProducts] = useState(category?.products ?? []);

  // server action state
  const [state, dispatch, isPending] = useActionState(updateProductOrder, {
    errors: [],
    success: "",
  });

  useEffect(() => {
    if (category?.products) {
      setProducts(category.products);
    }
  }, [category]);

  useActionFeedback(state);

  const handleMove = (direction: "up" | "down", e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();

    const currentIndex = products.findIndex((p) => p.id === id);
    if (currentIndex === -1) return;
    const newIndex = direction === "up" ? currentIndex - 1 : currentIndex + 1;

    // Si el nuevo índice no es válido, no hacemos nada
    if (newIndex < 0 || newIndex >= products.length) return;

    // 👇 Usa la misma lógica que en desktop
    const newItems = arrayMove(products, currentIndex, newIndex);
    setProducts(newItems);

    const order = newItems.map((it, index) => ({
      id: it.id,
      position: index,
    }));

    startTransition(() => {
      dispatch(order);
    });
  };

  return (
    <div className="flex flex-col md:hidden">
      {/* Botón para subir */}
      <MenuItem>
        <button
          type="button"
          // disabled={isPending || products.findIndex((p) => p.id === id) <= 0} // si está arriba del todo, no sube más
          onClick={(e) => handleMove("up", e)}
          className={`${menuItemCls} md:hidden ${isPending ? "opacity-40" : ""}`}
        >
          <ArrowUp className="size-4" strokeWidth={2} /> Mover arriba
        </button>
      </MenuItem>
      {/* Botón para bajar */}
      <MenuItem>
        <button
          type="button"
          //  disabled={isPending || products.findIndex((p) => p.id === id) === products.length - 1}
          onClick={(e) => handleMove("down", e)}
          className={`${menuItemCls} md:hidden ${isPending ? "opacity-40" : ""}`}
        >
          <ArrowDown className="size-4" strokeWidth={2} /> Mover abajo
        </button>
      </MenuItem>
    </div>
  );
}

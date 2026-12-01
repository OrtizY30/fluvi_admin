"use client";

import { Product } from "@/src/schemas";
import React, { startTransition, useEffect, useRef, useState } from "react";
import { useActionState } from "react";
import { toogleAvailabilityProduct } from "@/actions/product/toogle-availability-product-action";
import { Eye, EyeOff } from "lucide-react";
import { MenuItem } from "@headlessui/react";
import { useActionFeedback } from "@/src/hooks/useActionFeedback";
import { useCategoriesStore } from "@/store/useCategoriesStore";

type ToggleAvailabilityButtonProps = {
  product: Product;
};

export default function ToggleAvailabilityMobile({
  product,
}: ToggleAvailabilityButtonProps) {
  const [isChecked, setIsChecked] = useState(product.isAvailable);
  const previousCheckedRef = useRef(product.isAvailable);
  const nextCheckedRef = useRef(product.isAvailable);

  useEffect(() => {
    setIsChecked(product.isAvailable);
    previousCheckedRef.current = product.isAvailable;
    nextCheckedRef.current = product.isAvailable;
  }, [product.isAvailable]);

  // 🔧 Atamos la acción al ID del producto
  const toggleWithId = toogleAvailabilityProduct.bind(null, product.id);

  // 🔧 useActionState para controlar estado del action
  const [state, dispatch, isPending] = useActionState(toggleWithId, {
    errors: [],
    success: "",
  });

  useActionFeedback(state, {
    onError: () => {
      setIsChecked(previousCheckedRef.current);
    },
    onSuccess: () => {
      const updatedValue = nextCheckedRef.current;
      const currentCategories = useCategoriesStore.getState().categories;
      if (currentCategories) {
        useCategoriesStore.getState().setCategories(
          currentCategories.map((category) => ({
            ...category,
            products: category.products.map((item) =>
              item.id === product.id
                ? { ...item, isAvailable: updatedValue }
                : item
            ),
          }))
        );
      }
    },
  });

  // 🔧 Optimistic UI con cambio inmediato y luego dispatch
  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation(); // 👈 evita que el menú se cierre
    e.preventDefault();
    if (isPending) return;
    const next = !isChecked;
    previousCheckedRef.current = isChecked;
    nextCheckedRef.current = next;
    setIsChecked(next);
    startTransition(() => {
      dispatch(); // 🔧 hace el request al backend
    });
  };

  return (
    <MenuItem>
      <div
        onClick={(e) => handleToggle(e)}
        className={`text-xs ${
          isPending && "opacity-10"
        } font-semibold md:hidden hover:bg-gray-200 border-b border-gray-300 p-4 flex text-gray-700 items-center w-full gap-1 cursor-pointer`}
      >
        {isChecked ? (
          <>
            {" "}
            <Eye className="size-4" strokeWidth={1.5} /> Disponible
          </>
        ) : (
          <>
            {" "}
            <EyeOff className="size-4" strokeWidth={1.5} /> Desactivado
          </>
        )}
      </div>
    </MenuItem>
  );
}

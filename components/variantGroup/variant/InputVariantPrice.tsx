import { updateVariant } from "@/actions/variant/update-variant-action";
import { Variant } from "@/src/schemas";
import { TextField } from "@/components/ui/fluvi";
import React, {
  startTransition,
  useActionState,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { useActionFeedback } from "@/src/hooks/useActionFeedback";
import { useCategoriesStore } from "@/store/useCategoriesStore";

export default function InputVariantPrice({
  variant,
  onPriceUpdated,
}: {
  variant: Variant;
  onPriceUpdated?: (price: number) => void;
}) {
  const [formData, setFormData] = useState({
    price: variant.price,
  });
  const lastSavedPriceRef = useRef(String(variant.price ?? ""));
  const pendingPriceRef = useRef<number>(variant.price);

  useEffect(() => {
    setFormData({ price: variant.price });
    lastSavedPriceRef.current = String(variant.price ?? "");
    pendingPriceRef.current = variant.price;
  }, [variant.price]);

  const updateVariantWithId = updateVariant.bind(null, variant.id);

  const [state, dispatch] = useActionState(updateVariantWithId, {
    errors: [],
    success: "",
    data: formData,
  });

  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  useActionFeedback(state, {
    onSuccess: () => {
      const savedPrice = pendingPriceRef.current;
      lastSavedPriceRef.current = String(savedPrice);
      onPriceUpdated?.(savedPrice);
      const currentCategories = useCategoriesStore.getState().categories;
      if (currentCategories) {
        useCategoriesStore.getState().setCategories(
          currentCategories.map((category) => ({
            ...category,
            products: category.products.map((product) =>
              product.variantGroup
                ? {
                    ...product,
                    variantGroup: {
                      ...product.variantGroup,
                      variants: product.variantGroup.variants.map((item) =>
                        item.id === variant.id
                          ? { ...item, price: savedPrice }
                          : item
                      ),
                    },
                  }
                : product
            ),
          }))
        );
      }
    },
  });

  // 🔥 Manejar cambios con debounce
  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const { name, value } = e.target;

      // convertir a número si el campo es price o discount
      const parsedValue =
        name === "price" || name === "discount"
          ? value === ""
            ? ""
            : Number(value)
          : value;

      setFormData((prev) => ({ ...prev, [name]: parsedValue }));

      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }

      debounceRef.current = setTimeout(() => {
        if (
          value.trim() &&
          value !== lastSavedPriceRef.current
        ) {
          if (typeof parsedValue === "number") {
            pendingPriceRef.current = parsedValue;
          }
          const fd = new FormData();
          fd.append("field", name);
          fd.append("value", String(parsedValue)); // 👈 lo mandamos como string, backend lo parsea

          startTransition(() => {
            dispatch(fd);
          });
        }
      }, 2000);
    },
    [dispatch]
  );

  return (
    <TextField
      type="number"
      inputMode="decimal"
      name="price"
      label="Precio"
      prefix="$"
      min={0}
      value={formData.price}
      onChange={handleChange}
    />
  );
}

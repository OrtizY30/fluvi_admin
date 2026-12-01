import {  VariantGroup } from "@/src/schemas";
import { TextField } from "@mui/material";
import React, {
  useActionState,
  useEffect,
  useState,
  useCallback,
  useRef,
  startTransition,
} from "react";
import { updateTitleVariantGroup } from "@/actions/variantGroup/update-title-action";
import { useActionFeedback } from "@/src/hooks/useActionFeedback";
import { useCategoriesStore } from "@/store/useCategoriesStore";

export default function InputVariantGroup({
  variantGroup,
}: {
  variantGroup: VariantGroup;
}) {
  const [formData, setFormData] = useState({
    title: variantGroup?.title || "",
  });
  const lastSavedTitleRef = useRef(variantGroup?.title || "");
  const pendingTitleRef = useRef(variantGroup?.title || "");

  useEffect(() => {
    const nextTitle = variantGroup?.title || "";
    setFormData({ title: nextTitle });
    lastSavedTitleRef.current = nextTitle;
  }, [variantGroup?.title]);

  const updateTitleVariantGroupWithId = updateTitleVariantGroup.bind(
    null,
    variantGroup!.id
  );

  const [state, dispatch] = useActionState(updateTitleVariantGroupWithId, {
    errors: [],
    success: "",
    data: {
      title: formData.title,
    },
  });

  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  useActionFeedback(state, {
    onSuccess: () => {
      const savedTitle = pendingTitleRef.current;
      lastSavedTitleRef.current = savedTitle;
      const currentCategories = useCategoriesStore.getState().categories;
      if (currentCategories) {
        useCategoriesStore.getState().setCategories(
          currentCategories.map((category) => ({
            ...category,
            products: category.products.map((product) =>
              product.variantGroup?.id === variantGroup.id
                ? {
                    ...product,
                    variantGroup: {
                      ...product.variantGroup,
                      title: savedTitle,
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
      const value = e.target.value;

      setFormData((prev) => ({ ...prev, title: value }));

      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }

      debounceRef.current = setTimeout(() => {
        const trimmed = value.trim();
        if (trimmed && trimmed !== lastSavedTitleRef.current) {
          pendingTitleRef.current = trimmed;
          const fd = new FormData();
          fd.append("title", trimmed);

          startTransition(() => {
            dispatch(fd);
          });
        }
      }, 2000); // ⏳ espera 2s desde la última tecla
    },
    [dispatch]
  );

  return (
    <TextField
      id="outlined-basic"
      variant="outlined"
      size="small"
      name="title"
      label="Ponle un título a tus variantes"
      value={formData.title}
      onChange={handleChange}
      className="w-full"
      sx={{
        mb: 2,

        "& .MuiOutlinedInput-root": {
          borderRadius: 4, // aquí se aplica el borderRadius al input
        },
      }}
    />
  );
}

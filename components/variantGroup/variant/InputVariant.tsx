import { updateVariant } from "@/actions/variant/update-variant-action";
import { Variant } from "@/src/schemas";
import { TextField } from "@mui/material";
import React, {
  useActionState,
  useEffect,
  useState,
  useCallback,
  useRef,
  startTransition,
} from "react";
import { useActionFeedback } from "@/src/hooks/useActionFeedback";
import { useCategoriesStore } from "@/store/useCategoriesStore";

export default function InputVariant({ variant }: { variant: Variant }) {
  const [formData, setFormData] = useState({
    name: variant.name,
  });
  const lastSavedNameRef = useRef(variant.name);
  const pendingNameRef = useRef(variant.name);

  useEffect(() => {
    setFormData({ name: variant.name });
    lastSavedNameRef.current = variant.name;
  }, [variant.name]);

  const updateVariantWithId = updateVariant.bind(null, variant.id);

  const [state, dispatch] = useActionState(updateVariantWithId, {
    errors: [],
    success: "",
    data: formData
  });

  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  useActionFeedback(state, {
    onSuccess: () => {
      const savedName = pendingNameRef.current;
      lastSavedNameRef.current = savedName;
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
                          ? { ...item, name: savedName }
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

    setFormData((prev) => ({ ...prev, [name]: value }));

    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    debounceRef.current = setTimeout(() => {
      if (value.trim() && value !== lastSavedNameRef.current) {
        pendingNameRef.current = value;
        const fd = new FormData();
        fd.append("field", name);   // 👈 el input decide el campo
        fd.append("value", value);  // 👈 el valor actualizado

        startTransition(() => {
           if (value.trim() === "") {
            return;
          }

          // Para todo lo demás, sí la disparamos
          dispatch(fd);
        });
      }
    }, 2000);
  },
  [dispatch]
);

  return (
    <TextField
      id="standard-basic"
      name="name"
      label="Variante"
      variant="standard"
      value={formData.name}
      onChange={handleChange}
      size="small"
      sx={{
        "& .MuiInputBase-input": {
          fontSize: "1rem",
          padding: "0px 0",
          mt: "-5px",
        },
        "& .MuiInputLabel-root": {
          fontSize: "0.875rem",

        },
           "& .MuiOutlinedInput-root": {
              borderRadius: 4, // aquí se aplica el borderRadius al input
            },
      }}
      
    />
  );
}

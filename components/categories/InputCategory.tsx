import { updateCategory } from "@/actions/category/update-category-action";
import { Category } from "@/src/schemas";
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

export default function InputCategory({ category }: { category: Category }) {
  const [formData, setFormData] = useState({ name: category.name });
  const lastSavedNameRef = useRef(category.name);
  const pendingNameRef = useRef(category.name);
  const updateCategoryWithId = updateCategory.bind(null, category.id);

  useEffect(() => {
    setFormData({ name: category.name });
    lastSavedNameRef.current = category.name;
  }, [category.name]);

  const [state, dispatch] = useActionState(updateCategoryWithId, {
    errors: [],
    success: "",
    data: {
      name: formData.name,
    },
  });

  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  useActionFeedback(state, {
    onSuccess: () => {
      const savedName = pendingNameRef.current;
      lastSavedNameRef.current = savedName;
      const currentCategories = useCategoriesStore.getState().categories;
      if (currentCategories) {
        useCategoriesStore.getState().setCategories(
          currentCategories.map((cat) =>
            cat.id === category.id ? { ...cat, name: savedName } : cat
          )
        );
      }
    },
  });

  // 🔥 Manejar cambios con debounce
  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value;

      setFormData((prev) => ({ ...prev, name: value }));

      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }

      debounceRef.current = setTimeout(() => {
        const trimmed = value.trim();
        if (trimmed && trimmed !== lastSavedNameRef.current) {
          pendingNameRef.current = trimmed;
          const fd = new FormData();
          fd.append("name", trimmed);

          startTransition(() => {
            dispatch(fd);
          });
        }
      }, 2000); // ⏳ espera 600ms desde la última tecla
    },
    [dispatch]
  );

  return (
    <TextField
      id="standard-basic"
      name="name"
      label="Categoría"
      variant="standard"
      value={formData.name}
      onChange={handleChange}
      size="small"
      sx={{
        width: "100%",
        "& .MuiInputBase-input": {
          fontSize: "1rem",
          padding: "0px 0",
          mt: "-5px",
        },
        "& .MuiInputLabel-root": {
          fontSize: "0.875rem",
        },
      }}
    />
  );
}

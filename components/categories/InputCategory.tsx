import { updateCategory } from "@/actions/category/update-category-action";
import { Category } from "@/src/schemas";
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

export default function InputCategory({
  category,
  inputRef,
}: {
  category: Category;
  inputRef?: React.Ref<HTMLInputElement>;
}) {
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
    <input
      ref={inputRef}
      name="name"
      aria-label="Nombre de la categoría"
      title="Haz clic para cambiar el nombre"
      value={formData.name}
      onChange={handleChange}
      onClick={(e) => e.stopPropagation()}
      onKeyDown={(e) => {
        if (e.key === "Enter") e.currentTarget.blur();
      }}
      className="w-full min-w-0 truncate rounded-sm border border-transparent bg-transparent px-1.5 py-0.5 text-[17px] font-bold text-ink outline-none transition-colors hover:border-line focus:border-brand-primary focus:bg-surface-card focus:shadow-focus"
    />
  );
}

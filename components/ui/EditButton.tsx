import { Pencil } from "lucide-react";
import React from "react";

type EditButtonProps<T> = {
  item: T;
  onEdit: (item: T) => void;
  label?: string;
};
export default function EditButton<T>({ item, onEdit, label = "Editar" }: EditButtonProps<T>) {
  return (
    <button
      onClick={() => onEdit(item)}
      type="button"
      title={label}
      aria-label={label}
      className="inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-sm text-ink-secondary transition-colors hover:bg-surface-muted hover:text-ink focus-visible:shadow-focus focus-visible:outline-none"
    >
      <Pencil className="size-4" strokeWidth={2} />
    </button>
  );
}

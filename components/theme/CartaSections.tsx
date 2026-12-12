"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { updateCategoryCarta } from "@/actions/carta/carta-actions";
import { useCategoriesStore } from "@/store/useCategoriesStore";
import { Card, Switch, cn } from "@/components/ui/fluvi";
import { toast } from "@/src/lib/toast";

const NOTE_MAX = 200;

/**
 * Secciones de la carta: mostrar u ocultar cada categoría en la carta (sigue en el menú normal)
 * y una nota corta por sección ("Las arepas incluyen…"), que se ve en el menú, la carta y el PDF.
 */
export default function CartaSections({ onSaved }: { onSaved?: () => void }) {
  const categories = useCategoriesStore((s) => s.categories);
  const setCategories = useCategoriesStore((s) => s.setCategories);
  const [drafts, setDrafts] = useState<Record<number, string>>({});
  const [saving, setSaving] = useState<number | null>(null);

  if (!categories?.length) return null;

  const patchLocal = (id: number, data: { note?: string | null; hideInCarta?: boolean }) =>
    setCategories(categories.map((c) => (c.id === id ? { ...c, ...data } : c)));

  const save = async (id: number, field: "note" | "hideInCarta", value: string | boolean | null) => {
    setSaving(id);
    const res = await updateCategoryCarta(id, field, value);
    setSaving(null);
    if (!res.ok) {
      toast.error(res.error ?? "No pudimos guardar el cambio.");
      return false;
    }
    patchLocal(id, field === "note" ? { note: (value as string | null) || null } : { hideInCarta: value as boolean });
    onSaved?.();
    return true;
  };

  const shown = categories.filter((c) => !c.hideInCarta).length;

  return (
    <Card
      title="Secciones de la carta"
      description={`${shown} de ${categories.length} secciones visibles. Ocultar una sección la quita solo de la carta; sigue en tu menú.`}
    >
      <ul className="flex flex-col divide-y divide-line">
        {categories.map((c) => {
          const visible = !c.hideInCarta;
          const draft = drafts[c.id] ?? c.note ?? "";
          const dirty = draft.trim() !== (c.note ?? "");
          return (
            <li key={c.id} className="flex flex-col gap-2 py-3 first:pt-0 last:pb-0">
              <div className="flex items-center gap-3">
                {visible ? (
                  <Eye className="size-4 shrink-0 text-ink-secondary" strokeWidth={2} aria-hidden />
                ) : (
                  <EyeOff className="size-4 shrink-0 text-ink-disabled" strokeWidth={2} aria-hidden />
                )}
                <p className={cn("min-w-0 flex-1 truncate text-sm font-semibold", visible ? "text-ink" : "text-ink-disabled")}>
                  {c.name}
                  <span className="ml-1.5 text-xs font-normal text-ink-secondary">{c.products.length} platos</span>
                </p>
                <Switch
                  checked={visible}
                  disabled={saving === c.id}
                  onChange={(next) => void save(c.id, "hideInCarta", !next)}
                  aria-label={`Mostrar ${c.name} en la carta`}
                />
              </div>
              <div className="pl-7">
                <input
                  value={draft}
                  maxLength={NOTE_MAX}
                  disabled={saving === c.id}
                  placeholder="Nota de la sección (opcional). Ej.: Incluyen queso costeño, papa chongo y salsas."
                  onChange={(e) => setDrafts((d) => ({ ...d, [c.id]: e.target.value }))}
                  onBlur={() => {
                    if (dirty) void save(c.id, "note", draft.trim() || null);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") (e.target as HTMLInputElement).blur();
                  }}
                  className="h-9 w-full rounded-sm border border-line-strong bg-surface-card px-2.5 text-[13px] text-ink shadow-soft placeholder:text-ink-disabled focus:border-brand-primary focus:shadow-focus focus:outline-none disabled:opacity-60"
                />
              </div>
            </li>
          );
        })}
      </ul>
      <p className="mt-3 text-xs text-ink-secondary">La nota se guarda al salir del campo y también se ve en tu menú, bajo el nombre de la sección.</p>
    </Card>
  );
}

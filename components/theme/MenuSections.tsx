"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { Camera, ImagePlus, Trash2 } from "lucide-react";
import { CldUploadWidget } from "next-cloudinary";
import { updateCategoryCarta } from "@/actions/carta/carta-actions";
import { Button, Card, cn } from "@/components/ui/fluvi";
import { toast } from "@/src/lib/toast";
import { getImagetPath } from "@/src/utils";
import type { Theme } from "@/src/schemas";
import { useCategoriesStore } from "@/store/useCategoriesStore";

export type SectionStyle = Theme["sectionStyle"];

/** Mismos estilos que dibuja el menú público (fluvi_menu/components/menu/SectionHeader.tsx). */
const STYLES: { value: SectionStyle; name: string; help: string }[] = [
  { value: "simple", name: "Sencillo", help: "Solo el título, como siempre" },
  { value: "franja", name: "Franja", help: "Banda de color entre secciones" },
  { value: "portada", name: "Portada", help: "Foto grande con el nombre" },
];

/** Mini vista de cada estilo, con el color de botones del restaurante. */
function StyleThumb({ style, color }: { style: SectionStyle; color: string }) {
  return (
    <span className="flex h-[72px] flex-col gap-1.5 overflow-hidden rounded-sm bg-surface-muted p-2" aria-hidden>
      {style === "simple" && <span className="h-1.5 w-10 rounded-full bg-ink/60" />}
      {style === "franja" && (
        <span className="-mx-2 flex h-5 shrink-0 items-center justify-between px-2" style={{ backgroundColor: color }}>
          <span className="h-1.5 w-10 rounded-full bg-white/90" />
          <span className="size-3.5 rounded-[3px] bg-white/60" />
        </span>
      )}
      {style === "portada" && (
        <span className="flex h-8 shrink-0 items-end rounded-xs bg-gradient-to-t from-ink to-ink/30 p-1.5">
          <span className="h-1.5 w-10 rounded-full bg-white/90" />
        </span>
      )}
      <span className="h-3 shrink-0 rounded-[3px] bg-surface-card" />
      <span className="h-3 shrink-0 rounded-[3px] bg-surface-card" />
    </span>
  );
}

/** Cómo se separan las secciones en el menú y la foto (opcional) de cada una. */
export default function MenuSections({
  value,
  color,
  onChange,
  onSaved,
  disabled,
}: {
  value: SectionStyle;
  color: string;
  onChange: (style: SectionStyle) => void;
  onSaved: () => void;
  disabled?: boolean;
}) {
  const categories = useCategoriesStore((s) => s.categories) ?? [];
  const [saving, setSaving] = useState<number | null>(null);
  // Sección a la que va la foto que se está subiendo (un solo cargador para todas)
  const target = useRef<number | null>(null);

  const saveImage = async (id: number, image: string | null) => {
    setSaving(id);
    const res = await updateCategoryCarta(id, "image", image);
    setSaving(null);
    if (!res.ok) {
      toast.error(res.error ?? "No pudimos guardar la foto.");
      return;
    }
    const store = useCategoriesStore.getState();
    store.setCategories((store.categories ?? []).map((c) => (c.id === id ? { ...c, image } : c)));
    toast.success(image ? "Foto de la sección guardada." : "Foto de la sección quitada.");
    onSaved();
  };

  return (
    <Card title="Secciones del menú" description="Cómo se separan hamburguesas, perros, bebidas… en tu menú.">
      <div role="radiogroup" aria-label="Estilo de las secciones" className="grid grid-cols-3 gap-2.5">
        {STYLES.map((st) => {
          const active = value === st.value;
          return (
            <button
              key={st.value}
              type="button"
              role="radio"
              aria-checked={active}
              disabled={disabled}
              onClick={() => !active && onChange(st.value)}
              className={cn(
                "flex min-w-0 cursor-pointer flex-col gap-1.5 rounded-md border p-2 text-left transition-colors hover:bg-surface-page disabled:cursor-not-allowed disabled:opacity-50",
                active ? "border-brand-primary shadow-focus" : "border-line",
              )}
            >
              <StyleThumb style={st.value} color={color} />
              <span className="text-[13px] font-bold text-ink">{st.name}</span>
              <span className="text-[11px] leading-tight text-ink-secondary">{st.help}</span>
            </button>
          );
        })}
      </div>

      {value !== "simple" && categories.length > 0 && (
        <CldUploadWidget
          uploadPreset="Fluvi-app"
          options={{
            maxFiles: 1,
            multiple: false,
            cropping: true,
            croppingAspectRatio: 2,
            showSkipCropButton: false,
          }}
          onSuccess={(result, { widget }) => {
            if (result.event !== "success" || target.current === null) return;
            const id = target.current;
            widget.close();
            const info = result.info;
            if (info && typeof info !== "string") void saveImage(id, info.secure_url);
          }}
        >
          {({ open }) => (
            <div className="mt-4 border-t border-line pt-4">
              <p className="text-sm font-semibold text-ink">Foto de cada sección (opcional)</p>
              <p className="text-xs text-ink-secondary">
                {value === "portada"
                  ? "Si no subes una, usamos la del primer producto de la sección que tenga foto."
                  : "Se ve en pequeño, a la derecha de la franja."}
              </p>
              <ul className="mt-2 flex flex-col divide-y divide-line">
                {categories.map((c) => (
                  <li key={c.id} className="flex items-center gap-3 py-2.5 last:pb-0">
                    <div className="relative flex h-11 w-[72px] shrink-0 items-center justify-center overflow-hidden rounded-sm border border-line bg-surface-muted text-ink-disabled">
                      {c.image ? (
                        <Image src={getImagetPath(c.image)} alt="" fill sizes="72px" className="object-cover" />
                      ) : (
                        <ImagePlus className="size-4" strokeWidth={2} />
                      )}
                    </div>
                    <p className="min-w-0 flex-1 truncate text-sm font-semibold text-ink">{c.name}</p>
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      loading={saving === c.id}
                      disabled={saving !== null}
                      aria-label={`${c.image ? "Cambiar" : "Subir"} foto de ${c.name}`}
                      onClick={() => {
                        target.current = c.id;
                        open();
                      }}
                      icon={<Camera className="size-4" strokeWidth={2} />}
                    >
                      {c.image ? "Cambiar" : "Subir"}
                    </Button>
                    {c.image && (
                      <button
                        type="button"
                        disabled={saving !== null}
                        aria-label={`Quitar foto de ${c.name}`}
                        onClick={() => void saveImage(c.id, null)}
                        className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-sm text-ink-secondary hover:bg-surface-muted hover:text-ink disabled:opacity-50"
                      >
                        <Trash2 className="size-4" strokeWidth={2} />
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </CldUploadWidget>
      )}
    </Card>
  );
}

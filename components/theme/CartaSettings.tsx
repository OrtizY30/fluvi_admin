"use client";

import { BookOpen, Download, LayoutGrid } from "lucide-react";
import type { ReactNode } from "react";
import { Card, Switch, cn } from "@/components/ui/fluvi";
import { useMenuUrl } from "@/components/ui/ContainerPhone";

export type CartaConfig = {
  cartaEnabled: boolean;
  defaultView: "menu" | "carta";
  cartaPhotos: boolean;
  cartaColumns: number;
  cartaStyle: "clasica" | "moderna" | "pizarra";
};

/** Plantillas de la carta (mismas que el menú y el PDF). */
const STYLES: { value: CartaConfig["cartaStyle"]; name: string; help: string }[] = [
  { value: "clasica", name: "Clásica", help: "Centrada, con puntos guía" },
  { value: "moderna", name: "Moderna", help: "Títulos en etiqueta de color" },
  { value: "pizarra", name: "Pizarra", help: "Tiza sobre pizarra oscura" },
];

/** Mini vista de cada plantilla para el selector. */
function StyleThumb({ style }: { style: CartaConfig["cartaStyle"] }) {
  const dark = style === "pizarra";
  const line = dark ? "bg-white/50" : "bg-ink/25";
  return (
    <span className={cn("flex h-16 flex-col gap-1 rounded-sm p-2", dark ? "bg-[#24292b]" : "bg-surface-page")}>
      {style === "moderna" ? (
        <span className="h-2 w-10 rounded-[2px] bg-brand-primary" />
      ) : (
        <span className={cn("mx-auto h-1.5 w-12 rounded-full", dark ? "bg-[#f2c14e]" : "bg-brand-primary")} />
      )}
      {[0, 1, 2].map((i) => (
        <span key={i} className="flex items-center gap-1">
          <span className={cn("h-1 w-8 rounded-full", line)} />
          <span className={cn("h-px flex-1", style === "moderna" ? "" : dark ? "border-b border-dashed border-white/30" : "border-b border-dotted border-ink/30")} />
          <span className={cn("h-1 w-3 rounded-full", style === "moderna" ? "bg-brand-primary" : line)} />
        </span>
      ))}
    </span>
  );
}

/** Selector de dos opciones con el estilo de los temas sugeridos. */
export function Segmented<T extends string | number>({
  value,
  options,
  onChange,
  disabled,
  ariaLabel,
}: {
  value: T;
  options: { value: T; label: ReactNode }[];
  onChange: (v: T) => void;
  disabled?: boolean;
  ariaLabel: string;
}) {
  return (
    <div role="radiogroup" aria-label={ariaLabel} className="inline-flex rounded-md bg-surface-muted p-1">
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={String(o.value)}
            type="button"
            role="radio"
            aria-checked={active}
            disabled={disabled}
            onClick={() => onChange(o.value)}
            className={cn(
              "flex h-8 cursor-pointer items-center gap-1.5 rounded-sm px-3 text-[13px] font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-50",
              active ? "bg-surface-card text-ink shadow-soft" : "text-ink-secondary hover:text-ink",
            )}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

function Row({ title, help, children }: { title: string; help?: string; children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-3 border-b border-line py-3 first:pt-0 last:border-b-0 last:pb-0">
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-ink">{title}</p>
        {help && <p className="text-xs text-ink-secondary">{help}</p>}
      </div>
      {children}
    </div>
  );
}

/**
 * Configuración de la "carta estilo PDF": una vista alterna del menú público que se ve como
 * una carta impresa (con zoom). Cada cambio se guarda al instante.
 */
export default function CartaSettings({
  value,
  onChange,
  disabled,
}: {
  value: CartaConfig;
  onChange: (patch: Partial<CartaConfig>) => void;
  disabled?: boolean;
}) {
  const off = !value.cartaEnabled;
  const { url: menuUrl, ready } = useMenuUrl();
  // El menú genera el PDF al abrir la carta con ?pdf=1 (mismo PDF que descargan los clientes)
  const pdfUrl = `${menuUrl}${menuUrl.includes("?") ? "&" : "?"}vista=carta&pdf=1`;
  return (
    <Card
      title="Carta estilo PDF"
      description="Una vista de tu menú como carta impresa: tus clientes la ven completa y hacen zoom con los dedos."
    >
      <Row title="Mostrar la carta" help="Agrega el botón «Ver carta» en tu menú.">
        <Switch
          checked={value.cartaEnabled}
          disabled={disabled}
          onChange={(next) => onChange(next ? { cartaEnabled: true } : { cartaEnabled: false, defaultView: "menu" })}
          aria-label="Mostrar la carta estilo PDF"
        />
      </Row>
      <Row title="Al escanear el QR, mostrar" help="Lo primero que ven tus clientes al abrir el menú.">
        <Segmented
          ariaLabel="Vista inicial del menú"
          value={value.defaultView}
          disabled={disabled || off}
          onChange={(v) => onChange({ defaultView: v })}
          options={[
            { value: "menu", label: <><LayoutGrid className="size-4" strokeWidth={2} />Menú</> },
            { value: "carta", label: <><BookOpen className="size-4" strokeWidth={2} />Carta</> },
          ]}
        />
      </Row>
      <div className="border-b border-line py-3">
        <p className="text-sm font-semibold text-ink">Plantilla</p>
        <p className="mb-2.5 text-xs text-ink-secondary">El estilo de la hoja, en pantalla y en el PDF.</p>
        <div role="radiogroup" aria-label="Plantilla de la carta" className="grid grid-cols-3 gap-2.5">
          {STYLES.map((st) => {
            const active = value.cartaStyle === st.value;
            return (
              <button
                key={st.value}
                type="button"
                role="radio"
                aria-checked={active}
                disabled={disabled || off}
                onClick={() => onChange({ cartaStyle: st.value })}
                className={cn(
                  "flex cursor-pointer flex-col gap-1.5 rounded-md border p-2 text-left transition-colors hover:bg-surface-page disabled:cursor-not-allowed disabled:opacity-50",
                  active ? "border-brand-primary shadow-focus" : "border-line",
                )}
              >
                <StyleThumb style={st.value} />
                <span className="text-[13px] font-bold text-ink">{st.name}</span>
                <span className="text-[11px] leading-tight text-ink-secondary">{st.help}</span>
              </button>
            );
          })}
        </div>
      </div>
      <Row title="Fotos de los platos" help="Una miniatura al lado de cada plato.">
        <Switch
          checked={value.cartaPhotos}
          disabled={disabled || off}
          onChange={(next) => onChange({ cartaPhotos: next })}
          aria-label="Mostrar fotos en la carta"
        />
      </Row>
      <Row title="Carta en PDF" help="Para imprimirla en el local o enviarla. Incluye un QR para pedir y la fecha de los precios.">
        <a
          href={off || !ready ? undefined : pdfUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-disabled={off || !ready}
          className={cn(
            "inline-flex h-9 items-center gap-1.5 rounded-md border border-line-strong bg-surface-card px-3 text-[13px] font-bold text-ink transition-colors",
            off || !ready ? "pointer-events-none opacity-50" : "hover:bg-surface-muted",
          )}
        >
          <Download className="size-4" strokeWidth={2} />
          Descargar PDF
        </a>
      </Row>
      <Row title="Columnas" help="Dos columnas se parece más a una carta impresa; una se lee mejor en el celular.">
        <Segmented
          ariaLabel="Columnas de la carta"
          value={value.cartaColumns}
          disabled={disabled || off}
          onChange={(v) => onChange({ cartaColumns: v })}
          options={[
            { value: 1, label: "1 columna" },
            { value: 2, label: "2 columnas" },
          ]}
        />
      </Row>
    </Card>
  );
}

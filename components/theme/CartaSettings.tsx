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
};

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

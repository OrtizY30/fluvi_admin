"use client";

import { Menu, Transition } from "@headlessui/react";
import { HexColorPicker } from "react-colorful";
import { Fragment } from "react";
import { Check, Plus } from "lucide-react";
import { Card, TextField, cn } from "@/components/ui/fluvi";

type SetColor = React.Dispatch<React.SetStateAction<string>>;

type QrThemeProps = {
  backgroundColor: string;
  setBackgroundColor: SetColor;
  codeColor: string;
  setCodeColor: SetColor;
  caption: string;
  setCaption: SetColor;
};

const CODE_SWATCHES = ["#1E1B1A", "#E20A33", "#B30828", "#1D4ED8", "#15803D"];
const BG_SWATCHES = ["#FFFFFF", "#FAF7F5", "#FDE6EA", "#FFB21E", "#E20A33"];

function ColorField({
  label,
  value,
  onChange,
  swatches,
  name,
}: {
  label: string;
  value: string;
  onChange: SetColor;
  swatches: string[];
  name: string;
}) {
  return (
    <div className="flex flex-col gap-2">
      <span className="text-[13px] font-bold text-ink">{label}</span>
      <div className="flex flex-wrap items-center gap-2">
        {swatches.map((c) => {
          const active = value.toLowerCase() === c.toLowerCase();
          return (
            <button
              key={c}
              type="button"
              onClick={() => onChange(c)}
              aria-label={`${label}: ${c}`}
              aria-pressed={active}
              className={cn(
                "flex size-8 cursor-pointer items-center justify-center rounded-full border border-line-strong transition",
                active && "ring-2 ring-ink ring-offset-2",
              )}
              style={{ backgroundColor: c }}
            >
              {active && <Check className={cn("size-4", c === "#FFFFFF" || c === "#FAF7F5" || c === "#FDE6EA" || c === "#FFB21E" ? "text-ink" : "text-white")} />}
            </button>
          );
        })}

        {/* Color libre */}
        <Menu as="div" className="relative">
          <Menu.Button
            type="button"
            aria-label={`${label}: elegir otro color`}
            className="flex size-8 cursor-pointer items-center justify-center rounded-full border border-dashed border-line-strong text-ink-secondary hover:bg-surface-muted"
          >
            <Plus className="size-4" />
          </Menu.Button>
          <Transition
            as={Fragment}
            enter="transition ease-out duration-100"
            enterFrom="transform opacity-0 scale-95"
            enterTo="transform opacity-100 scale-100"
            leave="transition ease-in duration-75"
            leaveFrom="transform opacity-100 scale-100"
            leaveTo="transform opacity-0 scale-95"
          >
            <Menu.Items className="absolute left-0 top-full z-50 mt-2 w-56 origin-top-left rounded-md bg-surface-card p-3 shadow-overlay focus:outline-none">
              <HexColorPicker color={value ?? ""} onChange={(newColor) => onChange(newColor)} />
            </Menu.Items>
          </Transition>
        </Menu>

        <TextField
          name={name}
          aria-label={`${label} en HEX`}
          value={value ?? ""}
          onChange={(e) => onChange(e.target.value)}
          prefix="HEX"
          className="w-36"
        />
      </div>
    </div>
  );
}

export default function QrTheme({
  backgroundColor,
  setBackgroundColor,
  codeColor,
  setCodeColor,
  caption,
  setCaption,
}: QrThemeProps) {
  return (
    <Card title="Personaliza tu QR" description="Elige los colores con los que se imprimirá tu código.">
      <div className="flex flex-col gap-5">
        <ColorField
          label="Color del código"
          name="code-color"
          value={codeColor}
          onChange={setCodeColor}
          swatches={CODE_SWATCHES}
        />
        <ColorField
          label="Color de fondo"
          name="bg-color"
          value={backgroundColor}
          onChange={setBackgroundColor}
          swatches={BG_SWATCHES}
        />
        <TextField
          label="Texto debajo del código"
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          maxLength={60}
          placeholder="Escanea y pide desde tu celular"
        />
        <p className="text-xs text-ink-secondary">
          Consejo: usa un código oscuro sobre un fondo claro para que se escanee sin problemas.
        </p>
        {/* TODO(diseño): el diseño incluye "Mostrar el logo en el centro"; requiere definir el logo a usar y validar la lectura del QR. */}
      </div>
    </Card>
  );
}

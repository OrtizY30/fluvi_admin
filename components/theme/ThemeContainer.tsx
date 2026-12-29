"use client";

import { updateTheme } from "@/actions/profile/update-theme-action";
import React, {
  startTransition,
  useActionState,
  useCallback,
  useRef,
  useState,
} from "react";
import { Theme } from "@/src/schemas";
import { Menu, MenuButton, MenuItems } from "@headlessui/react";
import { HexColorPicker } from "react-colorful";
import { RotateCcw, Save } from "lucide-react";
import { useActionFeedback } from "@/src/hooks/useActionFeedback";
import { Badge, Button, Card, cn } from "@/components/ui/fluvi";
import ContainerPhone from "../ui/ContainerPhone";
import HeaderTheme from "./HeaderTheme";
import CartaSettings, { Segmented, type CartaConfig } from "./CartaSettings";
import CartaSections from "./CartaSections";
import CartaStatsCard from "./CartaStatsCard";
import MenuSections, { type SectionStyle } from "./MenuSections";
import { BookOpen, LayoutGrid } from "lucide-react";

type ThemeProfileProps = {
  theme: Theme;
};

type ThemeForm = {
  fontColor: string;
  otherColors: string;
  discountColor: string;
  buttonBgColor: string;
  buttonTextColor: string;
  backgroundColor: string;
  cardContrastColor: string;
};

type ColorFieldType = {
  label: string;
  help?: string;
  name: keyof ThemeForm;
  value: string;
  placeholder: string;
  handleChange: (e: { target: { name: string; value: string } }) => void;
};

const DEFAULT_THEME: ThemeForm = {
  fontColor: "#262626",
  otherColors: "#99a1af",
  discountColor: "#e20a33",
  buttonBgColor: "#e20a33",
  buttonTextColor: "#ffffff",
  backgroundColor: "#f3f4f6",
  cardContrastColor: "#ffffff",
};

/** Temas sugeridos: solo rellenan los campos en cliente; se guardan con "Guardar tema". */
const SUGGESTED_THEMES: { name: string; theme: ThemeForm }[] = [
  { name: "Fluvi rojo", theme: DEFAULT_THEME },
  {
    name: "Carbón",
    theme: {
      fontColor: "#f5f5f4",
      otherColors: "#a8a29e",
      discountColor: "#f59e0b",
      buttonBgColor: "#f5f5f4",
      buttonTextColor: "#1c1917",
      backgroundColor: "#1c1917",
      cardContrastColor: "#292524",
    },
  },
  {
    name: "Fresco",
    theme: {
      fontColor: "#1f2d1f",
      otherColors: "#6b7f6b",
      discountColor: "#e2702a",
      buttonBgColor: "#2f8f46",
      buttonTextColor: "#ffffff",
      backgroundColor: "#f2f7f0",
      cardContrastColor: "#ffffff",
    },
  },
  {
    name: "Mar",
    theme: {
      fontColor: "#10243e",
      otherColors: "#6b7c93",
      discountColor: "#e20a33",
      buttonBgColor: "#1e5fae",
      buttonTextColor: "#ffffff",
      backgroundColor: "#eef4fa",
      cardContrastColor: "#ffffff",
    },
  },
];

function ColorField({ label, help, name, value, placeholder, handleChange }: ColorFieldType) {
  return (
    <div className="flex items-center gap-3 border-b border-line py-3 last:border-b-0 last:pb-0 first:pt-0">
      <div className="min-w-0 flex-1">
        <label htmlFor={`color-${name}`} className="text-sm font-semibold text-ink">
          {label}
        </label>
        {help && <p className="text-xs text-ink-secondary">{help}</p>}
      </div>

      <Menu as="div" className="relative">
        <MenuButton
          type="button"
          aria-label={`Elegir ${label.toLowerCase()}`}
          className="size-8 cursor-pointer rounded-sm border border-line-strong shadow-soft focus-visible:shadow-focus focus-visible:outline-none"
          style={{ backgroundColor: value }}
        />
        <MenuItems
          transition
          anchor="bottom end"
          className="z-50 rounded-md border border-line bg-surface-card p-3 shadow-overlay focus:outline-none [--anchor-gap:8px]"
        >
          <HexColorPicker
            color={value ?? ""}
            onChange={(color) => handleChange({ target: { name, value: color } })}
          />
          <p className="mt-2 text-center text-xs font-bold uppercase text-ink-secondary">{value}</p>
        </MenuItems>
      </Menu>

      <input
        id={`color-${name}`}
        name={name}
        value={value ?? ""}
        onChange={handleChange}
        placeholder={placeholder}
        spellCheck={false}
        className="h-9 w-28 rounded-sm border border-line-strong bg-surface-card px-2.5 font-mono text-[13px] uppercase text-ink shadow-soft focus:border-brand-primary focus:shadow-focus focus:outline-none"
      />
    </div>
  );
}

export default function ThemeContainer({ theme }: ThemeProfileProps) {
  const debounceRef = useRef<NodeJS.Timeout | null>(null);
  const [formData, setFormData] = useState<ThemeForm>({
    fontColor: theme.fontColor || "",
    otherColors: theme.otherColors || "",
    discountColor: theme.discountColor || "",
    buttonBgColor: theme.buttonBgColor || "",
    buttonTextColor: theme.buttonTextColor || "",
    backgroundColor: theme.backgroundColor || "",
    cardContrastColor: theme.cardContrastColor || "",
  });
  const [carta, setCarta] = useState<CartaConfig>({
    cartaEnabled: theme.cartaEnabled ?? false,
    defaultView: theme.defaultView ?? "menu",
    cartaPhotos: theme.cartaPhotos ?? false,
    cartaColumns: theme.cartaColumns ?? 1,
    cartaStyle: (["clasica", "moderna", "pizarra"].includes(theme.cartaStyle ?? "") ? theme.cartaStyle : "clasica") as CartaConfig["cartaStyle"],
  });
  const [sectionStyle, setSectionStyle] = useState<SectionStyle>(theme.sectionStyle ?? "simple");
  // Vista que muestra el celular de la vista previa
  const [previewView, setPreviewView] = useState<"menu" | "carta">(
    theme.cartaEnabled && theme.defaultView === "carta" ? "carta" : "menu",
  );
  // Tema sugerido aplicado en cliente y aún sin guardar
  const [dirty, setDirty] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const updateThemeWithId = updateTheme.bind(null, theme.id);
  const [state, dispatch, isPending] = useActionState(updateThemeWithId, {
    errors: [],
    success: "",
  });

  useActionFeedback(state, {
    onSuccess: () => setRefreshKey((k) => k + 1),
  });

  const handleChange = useCallback(
    (e: { target: { name: string; value: string } }) => {
      const { name, value } = e.target;

      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));

      if (debounceRef.current) clearTimeout(debounceRef.current);

      debounceRef.current = setTimeout(() => {
        startTransition(() => {
          dispatch({ [name]: value });
        });
      }, 2000);
    },
    [dispatch]
  );

  const handleReset = () => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    setFormData(DEFAULT_THEME);
    setDirty(false);
    startTransition(() => {
      dispatch(DEFAULT_THEME);
    });
  };

  const applySuggested = (next: ThemeForm) => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    setFormData(next);
    setDirty(true);
  };

  const handleSave = () => {
    setDirty(false);
    startTransition(() => {
      dispatch(formData);
    });
  };

  // Carta estilo PDF: se guarda al instante y la vista previa salta a la carta
  const handleCarta = (patch: Partial<CartaConfig>) => {
    setCarta((prev) => ({ ...prev, ...patch }));
    if (patch.cartaEnabled === false) setPreviewView("menu");
    else setPreviewView("carta");
    startTransition(() => {
      dispatch(patch);
    });
  };

  // Secciones del menú: se guarda al instante y la vista previa muestra el menú
  const handleSectionStyle = (next: SectionStyle) => {
    setSectionStyle(next);
    setPreviewView("menu");
    startTransition(() => {
      dispatch({ sectionStyle: next });
    });
  };

  const isActiveTheme = (t: ThemeForm) =>
    (Object.keys(t) as (keyof ThemeForm)[]).every(
      (k) => t[k].toLowerCase() === (formData[k] || "").toLowerCase(),
    );

  return (
    <>
      <HeaderTheme
        actions={
          <>
            <Button
              type="button"
              variant="secondary"
              onClick={handleReset}
              disabled={isPending}
              icon={<RotateCcw className="size-4" strokeWidth={2} />}
            >
              Restablecer
            </Button>
            {dirty && (
              <Button
                type="button"
                variant="primary"
                onClick={handleSave}
                loading={isPending}
                icon={<Save className="size-4" strokeWidth={2} />}
              >
                Guardar tema
              </Button>
            )}
          </>
        }
      />

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex min-w-0 flex-col gap-5">
          {/* Temas sugeridos */}
          <Card title="Temas sugeridos" description="Elige uno como punto de partida y luego ajusta los colores.">
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              {SUGGESTED_THEMES.map(({ name, theme: t }) => {
                const active = isActiveTheme(t);
                return (
                  <button
                    key={name}
                    type="button"
                    onClick={() => applySuggested(t)}
                    aria-pressed={active}
                    className={cn(
                      "flex cursor-pointer flex-col gap-2 rounded-md border p-2.5 text-left transition-colors hover:bg-surface-page",
                      active ? "border-brand-primary shadow-focus" : "border-line",
                    )}
                  >
                    <span
                      className="flex h-12 items-end gap-1 rounded-sm p-1.5"
                      style={{ backgroundColor: t.backgroundColor }}
                    >
                      <span className="h-6 flex-1 rounded-xs" style={{ backgroundColor: t.cardContrastColor }} />
                      <span className="h-6 w-6 rounded-xs" style={{ backgroundColor: t.buttonBgColor }} />
                    </span>
                    <span className="text-[13px] font-bold text-ink">{name}</span>
                  </button>
                );
              })}
            </div>
            {dirty && (
              <p className="mt-3 rounded-md bg-warning-soft px-3 py-2 text-xs font-semibold text-warning">
                Aplicaste un tema sugerido. Toca «Guardar tema» para publicarlo en tu menú.
              </p>
            )}
          </Card>

          <MenuSections
            value={sectionStyle}
            color={formData.buttonBgColor || DEFAULT_THEME.buttonBgColor}
            onChange={handleSectionStyle}
            onSaved={() => { setPreviewView("menu"); setRefreshKey((k) => k + 1); }}
            disabled={isPending}
          />

          <CartaSettings value={carta} onChange={handleCarta} disabled={isPending} />
          {carta.cartaEnabled && (
            <>
              <CartaSections onSaved={() => { setPreviewView("carta"); setRefreshKey((k) => k + 1); }} />
              <CartaStatsCard />
            </>
          )}

          {/* General */}
          <Card title="General" description="Textos de tu menú.">
            <ColorField
              handleChange={handleChange}
              label="Color de las fuentes"
              name="fontColor"
              value={formData.fontColor}
              placeholder="#262626"
            />
            <ColorField
              handleChange={handleChange}
              label="Fuentes secundarias"
              help="Descripciones y textos de apoyo."
              name="otherColors"
              value={formData.otherColors}
              placeholder="#99A1AF"
            />
          </Card>

          {/* Botones */}
          <Card title="Botones" description="Botones de agregar y etiquetas de oferta.">
            <ColorField
              handleChange={handleChange}
              label="Color de fondo"
              name="buttonBgColor"
              value={formData.buttonBgColor}
              placeholder="#E20A33"
            />
            <ColorField
              handleChange={handleChange}
              label="Color de la fuente"
              name="buttonTextColor"
              value={formData.buttonTextColor}
              placeholder="#FFFFFF"
            />
            <ColorField
              handleChange={handleChange}
              label="Color de descuentos"
              name="discountColor"
              value={formData.discountColor}
              placeholder="#E20A33"
            />
          </Card>

          {/* Fondo */}
          <Card title="Fondo" description="Fondo general y tarjetas de producto.">
            <ColorField
              handleChange={handleChange}
              label="Color de fondo"
              name="backgroundColor"
              value={formData.backgroundColor}
              placeholder="#F3F4F6"
            />
            <ColorField
              handleChange={handleChange}
              label="Color de las tarjetas"
              name="cardContrastColor"
              value={formData.cardContrastColor}
              placeholder="#FFFFFF"
            />
          </Card>
        </div>

        {/* Vista previa */}
        <aside className="lg:sticky lg:top-0">
          <Card
            title="Vista previa"
            description="Se actualiza al guardar cada cambio."
            actions={<Badge tone="success">En vivo</Badge>}
          >
            <div className="mb-4 flex justify-center">
              <Segmented
                ariaLabel="Vista de la vista previa"
                value={previewView}
                onChange={setPreviewView}
                options={[
                  { value: "menu", label: <><LayoutGrid className="size-4" strokeWidth={2} />Menú</> },
                  { value: "carta", label: <><BookOpen className="size-4" strokeWidth={2} />Carta</> },
                ]}
              />
            </div>
            <ContainerPhone refreshKey={refreshKey} vista={previewView} />
          </Card>
        </aside>
      </div>
    </>
  );
}

"use client";

import Image from "next/image";
import Select from "react-select";

type Props = {
  defaultValue?: string;
  name?: string;
};
export const countries = [
  { value: "argentina", label: "Argentina", code: "ar" },
  { value: "bolivia", label: "Bolivia", code: "bo" },
  { value: "brasil", label: "Brasil", code: "br" },
  { value: "chile", label: "Chile", code: "cl" },
  { value: "colombia", label: "Colombia", code: "co" },
  { value: "costa rica", label: "Costa Rica", code: "cr" },
  { value: "cuba", label: "Cuba", code: "cu" },
  { value: "ecuador", label: "Ecuador", code: "ec" },
  { value: "el salvador", label: "El Salvador", code: "sv" },
  { value: "españa", label: "España", code: "es" },
  { value: "guatemala", label: "Guatemala", code: "gt" },
  { value: "honduras", label: "Honduras", code: "hn" },
  { value: "méxico", label: "México", code: "mx" },
  { value: "nicaragua", label: "Nicaragua", code: "ni" },
  { value: "panamá", label: "Panamá", code: "pa" },
  { value: "paraguay", label: "Paraguay", code: "py" },
  { value: "perú", label: "Perú", code: "pe" },
  { value: "puerto rico", label: "Puerto Rico", code: "pr" },
  { value: "república dominicana", label: "República Dominicana", code: "do" },
  { value: "uruguay", label: "Uruguay", code: "uy" },
  { value: "venezuela", label: "Venezuela", code: "ve" },
];

export default function CountrySelect({
  defaultValue,
  name = "country",
}: Props) {
  const options = countries.map((c) => ({
    ...c,
    flag: `https://flagcdn.com/${c.code}.svg`,
  }));

  const defaultOption = options.find((o) => o.value === defaultValue);

  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-[13px] font-bold text-ink" htmlFor={name}>
        País
      </label>
      <Select
        isSearchable={false}
        // id fijo: evita el error de hidratación de react-select (ids distintos en servidor y cliente)
        instanceId={`country-${name ?? "select"}`}
        inputId={name}
        name={name}
        placeholder="Selecciona un país"
        menuPlacement="top"
        menuPosition="fixed"
        defaultValue={defaultOption}
        options={options}
        required
        className="w-full text-base"
        getOptionValue={(option) => option.value} // opcional
        formatOptionLabel={(option) => (
          <div className="relative flex items-center gap-2 text-ink">
            <div className="relative h-3 size-5">
              <Image
                src={option.flag}
                alt={option.label}
                fill
                objectFit="cover"
              />
            </div>
            <span>{option.label}</span>
          </div>
        )}

        styles={{
          control: (base, state) => ({
            ...base,
            minHeight: 44,
            borderRadius: 8,
            borderColor: state.isFocused ? "var(--color-brand-primary)" : "var(--color-line-strong)",
            boxShadow: state.isFocused ? "var(--shadow-focus)" : "var(--shadow-soft)",
            "&:hover": { borderColor: state.isFocused ? "var(--color-brand-primary)" : "var(--color-line-strong)" },
          }),
          placeholder: (base) => ({ ...base, color: "var(--color-ink-disabled)", fontSize: 14 }),
          menu: (base) => ({
            ...base,
            borderRadius: 12,
            overflow: "hidden",
            boxShadow: "var(--shadow-overlay)",
          }),
          option: (base, state) => ({
            ...base,
            fontSize: 14,
            color: "var(--color-ink)",
            backgroundColor: state.isSelected
              ? "var(--color-brand-soft)"
              : state.isFocused
                ? "var(--color-surface-muted)"
                : "transparent",
          }),
        }}
      />
    </div>
  );
}

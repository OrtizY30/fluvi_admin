import { ModifierGroup } from "@/src/schemas";
import BtnDeleteModifiersGroup from "./BtnDeleteModifiersGroup";
import InputModifiersGroup from "./InputModifiersGroup";
import {
  startTransition,
  useActionState,
  useCallback,
  useRef,
  useState,
} from "react";
import { updateModifierGroup } from "@/actions/modifiersGroup/update-group-action";
import ModifierDetailsDrawer from "./Modifiers/ModifierDetailsDrawer";
import BtnCreateModifier from "@/components/modifiersGroup/Modifiers/BtnCreateModifier";
import { useActionFeedback } from "@/src/hooks/useActionFeedback";
import { useModifiersStore } from "@/store/useModifiersStore";
import { OptionGroupCard } from "./OptionGroupCard";
import { Switch, cn } from "@/components/ui/fluvi";

type ModifierDetailsProps = {
  modifiersGroups: ModifierGroup;
  expanded: boolean;
  toggleModifiersGroups: (id: number) => void;
};

export default function ModifierGroupsDetails({
  modifiersGroups,
  expanded,
  toggleModifiersGroups,
}: ModifierDetailsProps) {
  const [formData, setFormData] = useState({
    name: modifiersGroups.name || "",
    required: modifiersGroups.required || false,
    selectionType: modifiersGroups.selectionType || "SINGLE",
  });

  const debounceRef = useRef<NodeJS.Timeout | null>(null);
  const pendingPatchRef = useRef<Partial<ModifierGroup> | null>(null);

  const [state, dispatch] = useActionState(
    updateModifierGroup.bind(null, modifiersGroups.id),
    {
      errors: [],
      success: "",
    } // 👈 estado inicial
  );

  useActionFeedback(state, {
    onSuccess: () => {
      const patch = pendingPatchRef.current;
      if (!patch) return;
      const { modifierGroups, setModifiersGroups } =
        useModifiersStore.getState();
      setModifiersGroups(
        modifierGroups.map((group) =>
          group.id === modifiersGroups.id ? { ...group, ...patch } : group
        )
      );
    },
  });

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const { name, value } = e.target;

      let parsedValue: string | number | boolean = value;
      if (name === "required") {
        parsedValue = value === "true"; // <- convierte el string a boolean
      } else if (name === "selectionType") {
        // aquí lo mandamos como enum
        parsedValue = value as "SINGLE" | "MULTIPLE";
      }

      // actualizar el formData local
      setFormData((prev) => ({
        ...prev,
        [name]: parsedValue,
      }));

      // limpiar debounce previo
      if (debounceRef.current) clearTimeout(debounceRef.current);

      // disparar el update al backend con el campo cambiado
      debounceRef.current = setTimeout(() => {
        const fd = new FormData();
        fd.append(name, String(parsedValue)); // 👈 el backend recibe { [name]: value }
        startTransition(() => {
          if (name === "name" && value.trim() === "") {
            return;
          }
          const patch = { [name]: parsedValue } as Partial<ModifierGroup>;
          pendingPatchRef.current = patch;
          // Para todo lo demás, sí la disparamos
          dispatch(patch);
        });
      }, 2000);
    },
    [dispatch]
  );

  const optionsCount = modifiersGroups.modifiers.length;
  const max = modifiersGroups.maxSelections;
  const selectionLabel =
    formData.selectionType === "SINGLE"
      ? "Elige 1"
      : Number.isFinite(max) && max > 0
        ? `Máx. ${max}`
        : "Varios";

  // Mismo contrato que los radios anteriores: value "true"/"false" y "SINGLE"/"MULTIPLE".
  const emit = (name: string, value: string) =>
    handleChange({ target: { name, value } } as React.ChangeEvent<HTMLInputElement>);

  return (
    <OptionGroupCard
      title={formData.name || "Grupo sin nombre"}
      meta={`${optionsCount} ${optionsCount === 1 ? "opción" : "opciones"} · ${
        formData.required ? "Obligatorio" : "Opcional"
      } · ${selectionLabel}`}
      count={optionsCount}
      expanded={!!expanded}
      onToggle={() => toggleModifiersGroups(modifiersGroups.id)}
      actions={<BtnDeleteModifiersGroup modifiersGroups={modifiersGroups} />}
      footer={<BtnCreateModifier modifiersGroup={modifiersGroups} />}
    >
      <div className="flex flex-col gap-4 p-3">
        <InputModifiersGroup name={formData.name} handleChange={handleChange} />

        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-[13px] font-bold text-ink">Obligatorio</p>
            <p className="text-xs text-ink-secondary">El cliente debe elegir al menos una opción.</p>
          </div>
          <Switch
            checked={formData.required === true}
            onChange={(next) => emit("required", next ? "true" : "false")}
            aria-label="Grupo obligatorio"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <p className="text-[13px] font-bold text-ink">¿Cuántas opciones puede elegir?</p>
          <div className="grid grid-cols-2 gap-1 rounded-md bg-surface-muted p-1">
            {(
              [
                ["SINGLE", "Solo una"],
                ["MULTIPLE", "Varias"],
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                aria-pressed={formData.selectionType === value}
                onClick={() => emit("selectionType", value)}
                className={cn(
                  "h-9 cursor-pointer rounded-sm text-[13px] font-bold transition-colors",
                  formData.selectionType === value
                    ? "bg-surface-card text-ink shadow-soft"
                    : "text-ink-secondary hover:text-ink",
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="border-t border-line">
        {optionsCount > 0 ? (
          modifiersGroups.modifiers.map((modifier) => (
            <ModifierDetailsDrawer key={modifier.id} modifier={modifier} />
          ))
        ) : (
          <p className="px-3 py-4 text-center text-[13px] text-ink-secondary">
            Aún no tienes opciones en este grupo.
          </p>
        )}
      </div>
    </OptionGroupCard>
  );
}

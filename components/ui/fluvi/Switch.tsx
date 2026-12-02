"use client";
import { cn } from "./cn";

/** Interruptor (Figma: "Switch"). `tone="success"` para disponibilidad/tienda abierta. */
export function Switch({
  checked,
  onChange,
  disabled,
  label,
  tone = "brand",
  className,
  "aria-label": ariaLabel,
}: {
  checked: boolean;
  onChange?: (next: boolean) => void;
  disabled?: boolean;
  label?: string;
  tone?: "brand" | "success";
  className?: string;
  "aria-label"?: string;
}) {
  return (
    <label className={cn("inline-flex items-center gap-2.5", disabled ? "opacity-50" : "cursor-pointer", className)}>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={ariaLabel ?? label}
        disabled={disabled}
        onClick={() => onChange?.(!checked)}
        className={cn(
          "relative h-[22px] w-10 shrink-0 rounded-full transition-colors focus-visible:shadow-focus focus-visible:outline-none",
          checked ? (tone === "success" ? "bg-success" : "bg-brand-primary") : "bg-line-strong",
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 size-[18px] rounded-full bg-surface-card shadow-soft transition-all",
            checked ? "left-[20px]" : "left-0.5",
          )}
        />
      </button>
      {label && <span className="text-sm font-semibold text-ink">{label}</span>}
    </label>
  );
}

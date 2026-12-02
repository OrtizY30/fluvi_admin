"use client";

import { useId, useState, type InputHTMLAttributes, type ReactNode } from "react";
import { Eye, EyeOff } from "lucide-react";
import { cn } from "@/components/ui/fluvi";

/** Campo de contraseña con ver/ocultar, con el mismo estilo que `TextField` del kit. */
export default function PasswordField({
  label,
  help,
  error,
  icon,
  className,
  id,
  ...rest
}: Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & {
  label?: ReactNode;
  help?: ReactNode;
  error?: ReactNode;
  icon?: ReactNode;
}) {
  const auto = useId();
  const fid = id ?? auto;
  const [visible, setVisible] = useState(false);

  return (
    <div className={cn("flex w-full flex-col gap-1.5", className)}>
      {label && (
        <label htmlFor={fid} className="text-[13px] font-bold text-ink">
          {label}
        </label>
      )}
      <div
        className={cn(
          "flex h-11 w-full items-center gap-2 rounded-sm border bg-surface-card pl-3 pr-1 text-sm text-ink shadow-soft",
          "focus-within:border-brand-primary focus-within:shadow-focus",
          error ? "border-danger" : "border-line-strong",
        )}
      >
        {icon && <span className="text-ink-disabled">{icon}</span>}
        <input
          id={fid}
          type={visible ? "text" : "password"}
          className="h-full min-w-0 flex-1 bg-transparent outline-none placeholder:text-ink-disabled"
          {...rest}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? "Ocultar contraseña" : "Mostrar contraseña"}
          className="inline-flex size-9 cursor-pointer items-center justify-center rounded-sm text-ink-secondary hover:bg-surface-muted hover:text-ink"
        >
          {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
        </button>
      </div>
      {error ? (
        <p className="text-xs font-semibold text-danger">{error}</p>
      ) : help ? (
        <p className="text-xs text-ink-secondary">{help}</p>
      ) : null}
    </div>
  );
}

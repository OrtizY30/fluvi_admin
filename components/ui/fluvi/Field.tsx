import {
  forwardRef,
  useId,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "./cn";

const control =
  "w-full rounded-sm border bg-surface-card text-sm text-ink shadow-soft placeholder:text-ink-disabled " +
  "focus:border-brand-primary focus:shadow-focus focus:outline-none disabled:bg-surface-muted disabled:text-ink-disabled";

type Wrap = { label?: ReactNode; help?: ReactNode; error?: ReactNode; className?: string };

function Wrapper({ id, label, help, error, className, children }: Wrap & { id: string; children: ReactNode }) {
  return (
    <div className={cn("flex w-full flex-col gap-1.5", className)}>
      {label && (
        <label htmlFor={id} className="text-[13px] font-bold text-ink">
          {label}
        </label>
      )}
      {children}
      {error ? (
        <p className="text-xs font-semibold text-danger">{error}</p>
      ) : help ? (
        <p className="text-xs text-ink-secondary">{help}</p>
      ) : null}
    </div>
  );
}

/** Campo de texto (Figma: "Input"). Usa `prefix` para "$", "@", "fluvi.app/"… */
export const TextField = forwardRef<
  HTMLInputElement,
  Omit<InputHTMLAttributes<HTMLInputElement>, "prefix"> & Wrap & { prefix?: ReactNode; icon?: ReactNode }
>(function TextField({ label, help, error, className, prefix, icon, id, ...rest }, ref) {
  const auto = useId();
  const fid = id ?? auto;
  return (
    <Wrapper id={fid} label={label} help={help} error={error} className={className}>
      <div
        className={cn(
          control,
          "flex h-11 items-center gap-2 px-3 focus-within:border-brand-primary focus-within:shadow-focus",
          error ? "border-danger" : "border-line-strong",
        )}
      >
        {icon && <span className="text-ink-disabled">{icon}</span>}
        {prefix && <span className="text-sm text-ink-secondary">{prefix}</span>}
        <input ref={ref} id={fid} className="h-full min-w-0 flex-1 bg-transparent outline-none" {...rest} />
      </div>
    </Wrapper>
  );
});

export const SelectField = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement> & Wrap>(
  function SelectField({ label, help, error, className, id, children, ...rest }, ref) {
    const auto = useId();
    const fid = id ?? auto;
    return (
      <Wrapper id={fid} label={label} help={help} error={error} className={className}>
        <div className="relative">
          <select
            ref={ref}
            id={fid}
            className={cn(control, "h-11 appearance-none pl-3 pr-9", error ? "border-danger" : "border-line-strong")}
            {...rest}
          >
            {children}
          </select>
          <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-ink-secondary" />
        </div>
      </Wrapper>
    );
  },
);

export const TextAreaField = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement> & Wrap>(
  function TextAreaField({ label, help, error, className, id, rows = 3, ...rest }, ref) {
    const auto = useId();
    const fid = id ?? auto;
    return (
      <Wrapper id={fid} label={label} help={help} error={error} className={className}>
        <textarea
          ref={ref}
          id={fid}
          rows={rows}
          className={cn(control, "resize-none p-3", error ? "border-danger" : "border-line-strong")}
          {...rest}
        />
      </Wrapper>
    );
  },
);

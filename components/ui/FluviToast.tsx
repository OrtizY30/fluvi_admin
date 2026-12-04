import { AlertTriangle, CheckCircle2, Info, XCircle } from "lucide-react";

type FluviToastProps = {
  type: "success" | "error" | "info" | "warning";
  msg: string;
};

const ICONS = {
  success: { Icon: CheckCircle2, className: "text-success" },
  error: { Icon: XCircle, className: "text-danger" },
  info: { Icon: Info, className: "text-info" },
  warning: { Icon: AlertTriangle, className: "text-warning" },
} as const;

/**
 * Contenido de los avisos: una píldora compacta tipo "toast de Android" (ícono de estado +
 * mensaje corto). El contenedor y los tiempos viven en ToastNotification y src/lib/toast.
 */
export function FluviToast({ type, msg }: FluviToastProps) {
  const { Icon, className } = ICONS[type];
  return (
    <div className="flex min-w-0 items-center gap-2">
      <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-white">
        <Icon className={`size-4 ${className}`} strokeWidth={2.5} aria-hidden="true" />
      </span>
      <p className="line-clamp-2 min-w-0 text-[13px] font-semibold leading-snug text-white">{msg}</p>
    </div>
  );
}

type FluviToastProps = {
  type: "success" | "error" | "info" | "warning";
  msg: string;
};

const TITLES: Record<FluviToastProps["type"], string> = {
  success: "¡Listo!",
  error: "Algo salió mal",
  info: "Aviso",
  warning: "Atención",
};

/** Contenido de los toasts (react-toastify pone el ícono y el color de estado). */
export function FluviToast({ type, msg }: FluviToastProps) {
  return (
    <div className="flex w-full items-start gap-1 bg-transparent">
      <div className="min-w-0 flex-1">
        <p className="text-sm font-bold text-ink">{TITLES[type]}</p>
        <p className="text-xs text-ink-secondary">{msg}</p>
      </div>
    </div>
  );
}

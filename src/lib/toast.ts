import { createElement, isValidElement, type ReactNode } from "react";
import { toast as baseToast, type Id, type ToastOptions } from "react-toastify";
import { FluviToast } from "@/components/ui/FluviToast";

/** Contenedor del aviso de pedido nuevo (SocketNotifier), arriba a la derecha. */
export const ORDERS_TOAST_CONTAINER = "orders";

type Kind = "success" | "error" | "info" | "warning";

/** Duración por tipo: la confirmación es breve; los errores se leen con más calma. */
const DURATION: Record<Kind, number> = {
  success: 2000,
  info: 2500,
  warning: 3500,
  error: 4000,
};

let lastId: Id | null = null;

const messageOf = (content: ReactNode): string => {
  if (typeof content === "string") return content;
  if (isValidElement(content)) {
    const msg = (content.props as { msg?: unknown }).msg;
    return typeof msg === "string" ? msg : "";
  }
  return "";
};

function show(kind: Kind, content: ReactNode, options?: ToastOptions): Id {
  const notify = kind === "warning" ? baseToast.warning : baseToast[kind];

  // Avisos dirigidos a otro contenedor (p. ej. pedido nuevo) no siguen estas reglas.
  if (options?.containerId) return notify(content, options);

  const msg = messageOf(content);
  const toastId = options?.toastId ?? (msg ? `${kind}:${msg}` : undefined);

  // El mismo aviso ya está en pantalla (activar/desactivar 3 veces): no se repite.
  if (toastId != null && baseToast.isActive(toastId)) return toastId;

  // Uno a la vez: el aviso nuevo reemplaza al anterior en lugar de apilarse.
  if (lastId != null && lastId !== toastId) baseToast.dismiss(lastId);

  const node = typeof content === "string" ? createElement(FluviToast, { type: kind, msg: content }) : content;
  lastId = notify(node, { autoClose: DURATION[kind], ...options, ...(toastId != null && { toastId }) });
  return lastId;
}

type ShowFn = (content: ReactNode, options?: ToastOptions) => Id;

/**
 * Reemplazo de `toast` de react-toastify con los avisos de Fluvi: píldora compacta abajo,
 * corta, sin apilarse y sin repetir el mismo mensaje. Acepta texto o un <FluviToast />.
 */
export const toast = Object.assign(((content, options) => show("info", content, options)) as ShowFn, baseToast, {
  success: ((content, options) => show("success", content, options)) as ShowFn,
  error: ((content, options) => show("error", content, options)) as ShowFn,
  info: ((content, options) => show("info", content, options)) as ShowFn,
  warning: ((content, options) => show("warning", content, options)) as ShowFn,
  warn: ((content, options) => show("warning", content, options)) as ShowFn,
});

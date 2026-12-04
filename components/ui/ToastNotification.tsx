"use client";
import { Slide, ToastContainer } from "react-toastify";
import "react-toastify/ReactToastify.css";
import { ORDERS_TOAST_CONTAINER } from "@/src/lib/toast";

type ToastNotificationProps = {
  /** En el panel (móvil) los avisos se suben para no tapar la barra inferior. */
  withBottomBar?: boolean;
  /** Contenedor aparte, arriba a la derecha, para el aviso de pedido nuevo (no se mezcla). */
  withOrdersContainer?: boolean;
};

/**
 * Avisos de confirmación: píldora pequeña abajo al centro, de ~2 s y uno a la vez
 * (el nuevo reemplaza al anterior; ver src/lib/toast). Los errores duran un poco más.
 */
export default function ToastNotification({
  withBottomBar = false,
  withOrdersContainer = false,
}: ToastNotificationProps) {
  return (
    <>
      <ToastContainer
        position="bottom-center"
        autoClose={2000}
        hideProgressBar
        newestOnTop
        closeOnClick
        closeButton={false}
        pauseOnFocusLoss={false}
        draggable
        icon={false}
        limit={2}
        transition={Slide}
        className={`fluvi-toasts${withBottomBar ? " fluvi-toasts--bottombar" : ""}`}
        toastClassName="fluvi-toast"
      />
      {withOrdersContainer && (
        // Pedido nuevo: se queda hasta que lo toquen (sigue siendo el aviso importante).
        <ToastContainer
          containerId={ORDERS_TOAST_CONTAINER}
          position="top-right"
          toastClassName="rounded-md! shadow-overlay! font-sans!"
          style={{
            ["--toastify-color-success" as string]: "var(--color-success)",
          }}
        />
      )}
    </>
  );
}

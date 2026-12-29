"use client";
import { Slide, ToastContainer } from "react-toastify";
import "react-toastify/ReactToastify.css";

/**
 * Avisos de confirmación: píldora pequeña abajo al centro, de ~2 s y uno a la vez
 * (el nuevo reemplaza al anterior; ver src/lib/toast). Los errores duran un poco más.
 * El aviso de pedidos es aparte: components/admin/OrderAlertBar.
 */
export default function ToastNotification() {
  return (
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
      className="fluvi-toasts"
      toastClassName="fluvi-toast"
    />
  );
}

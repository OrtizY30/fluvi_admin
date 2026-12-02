"use client";
import { ToastContainer } from "react-toastify";
import "react-toastify/ReactToastify.css";

export default function ToastNotification() {
  return (
    <ToastContainer
      toastClassName="rounded-md! shadow-overlay! font-sans!"
      style={{
        // Colores de estado del sistema Fluvi para los íconos/barras de react-toastify
        ["--toastify-color-success" as string]: "var(--color-success)",
        ["--toastify-color-error" as string]: "var(--color-danger)",
        ["--toastify-color-warning" as string]: "var(--color-warning)",
        ["--toastify-color-info" as string]: "var(--color-info)",
      }}
    />
  );
}

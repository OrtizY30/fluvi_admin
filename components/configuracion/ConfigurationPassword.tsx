"use client";

import { updatePassword } from "@/actions/auth/update-password-action";
import { logoutAll } from "@/actions/auth/logout-all-action";
import { Eye, EyeOff, Lock, LogOut } from "lucide-react";
import React, { useActionState, useState, useTransition } from "react";
import { toast } from "react-toastify";
import { FluviToast } from "../ui/FluviToast";
import { useActionFeedback } from "@/src/hooks/useActionFeedback";

export default function ConfigurationPassword() {
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  });
  const [logoutAllError, setLogoutAllError] = useState("");
  const [isLoggingOutAll, startLogoutAllTransition] = useTransition();

  const [state, dispatch, isPending] = useActionState(updatePassword, {
    errors: [],
    success: "",
  });

  useActionFeedback(state);

  const handleLogoutAll = () => {
    if (isLoggingOutAll) return;
    setLogoutAllError("");
    startLogoutAllTransition(async () => {
      try {
        const result = await logoutAll();
        if (result?.error) {
          setLogoutAllError(result.error);
          toast.error(<FluviToast type="error" msg={result.error} />);
        }
      } catch (error) {
        if (
          error &&
          typeof error === "object" &&
          "digest" in error &&
          typeof (error as { digest?: unknown }).digest === "string" &&
          (error as { digest: string }).digest.startsWith("NEXT_REDIRECT")
        ) {
          throw error;
        }
        const msg = "No se pudo cerrar sesión en todos los dispositivos";
        setLogoutAllError(msg);
        toast.error(<FluviToast type="error" msg={msg} />);
      }
    });
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div className="bg-white shadow-md rounded-md p-6 border border-gray-100">
        <div>
          <div className="flex items-center gap-2">
            <Lock className="h-5 w-5 text-brand-primary" />
            <h1 className="text-xl font-semibold">Cambiar Contraseña</h1>
          </div>
          <p className="text-xs text-gray-600 mt-1">
            Actualiza tu contraseña para mantener tu cuenta segura. Al guardarla
            se cerrará tu sesión actual para que vuelvas a ingresar.
          </p>
        </div>

        {state.errors.length > 0 && (
          <div
            role="alert"
            className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700 space-y-1"
          >
            {state.errors.map((error, index) => (
              <p key={index} className="font-medium">
                {error}
              </p>
            ))}
          </div>
        )}

        <form action={dispatch} className="space-y-4 mt-4" noValidate>
          <div>
            <label htmlFor="currentPassword" className="label-input">
              Contraseña Actual
            </label>
            <div className="mt-2 relative">
              <input
                id="currentPassword"
                name="current_password"
                type={showPasswords.current ? "text" : "password"}
                autoComplete="current-password"
                required
                className="input pr-10"
              />
              <button
                type="button"
                aria-label={
                  showPasswords.current
                    ? "Ocultar contraseña actual"
                    : "Mostrar contraseña actual"
                }
                className="absolute right-0 top-0 h-full px-3 cursor-pointer"
                onClick={() =>
                  setShowPasswords({
                    ...showPasswords,
                    current: !showPasswords.current,
                  })
                }
              >
                {showPasswords.current ? (
                  <EyeOff className="size-5 text-gray-600" />
                ) : (
                  <Eye className="size-5 text-gray-600" />
                )}
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="newPassword" className="label-input">
              Nueva Contraseña
            </label>
            <div className="mt-2 relative">
              <input
                name="password"
                id="newPassword"
                type={showPasswords.new ? "text" : "password"}
                autoComplete="new-password"
                minLength={8}
                required
                className="input pr-10"
              />
              <button
                type="button"
                aria-label={
                  showPasswords.new
                    ? "Ocultar nueva contraseña"
                    : "Mostrar nueva contraseña"
                }
                className="absolute right-0 top-0 h-full px-3 cursor-pointer"
                onClick={() =>
                  setShowPasswords({ ...showPasswords, new: !showPasswords.new })
                }
              >
                {showPasswords.new ? (
                  <EyeOff className="size-5 text-gray-600" />
                ) : (
                  <Eye className="size-5 text-gray-600" />
                )}
              </button>
            </div>
            <p className="text-xs text-gray-500 mt-1">
              Mínimo 8 caracteres.
            </p>
          </div>

          <div>
            <label htmlFor="confirmPassword" className="label-input">
              Confirmar Nueva Contraseña
            </label>
            <div className="mt-2 relative">
              <input
                id="confirmPassword"
                name="password_confirmation"
                type={showPasswords.confirm ? "text" : "password"}
                autoComplete="new-password"
                minLength={8}
                required
                className="input pr-10"
              />
              <button
                type="button"
                aria-label={
                  showPasswords.confirm
                    ? "Ocultar confirmación de contraseña"
                    : "Mostrar confirmación de contraseña"
                }
                className="absolute right-0 top-0 h-full px-3 cursor-pointer"
                onClick={() =>
                  setShowPasswords({
                    ...showPasswords,
                    confirm: !showPasswords.confirm,
                  })
                }
              >
                {showPasswords.confirm ? (
                  <EyeOff className="size-5 text-gray-600" />
                ) : (
                  <Eye className="size-5 text-gray-600" />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isPending || isLoggingOutAll}
            className="w-full bg-brand-primary p-2.5 rounded-md hover:bg-red-700 text-white font-semibold cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isPending ? "Actualizando..." : "Actualizar Contraseña"}
          </button>
        </form>
      </div>

      <div className="bg-white shadow-md rounded-md p-6 border border-gray-100 space-y-4">
        <div>
          <div className="flex items-center gap-2">
            <LogOut className="h-5 w-5 text-brand-primary" />
            <h2 className="text-lg font-semibold">Sesiones activas</h2>
          </div>
          <p className="text-xs text-gray-600 mt-1">
            Cierra la sesión en todos los dispositivos y navegadores donde tu
            cuenta esté iniciada. Tendrás que volver a iniciar sesión.
          </p>
        </div>

        {logoutAllError && (
          <div
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700"
          >
            {logoutAllError}
          </div>
        )}

        <button
          type="button"
          onClick={handleLogoutAll}
          disabled={isLoggingOutAll || isPending}
          className="w-full border border-red-300 bg-red-50 hover:bg-red-100 text-red-700 font-semibold p-2.5 rounded-md cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2 text-sm"
        >
          <LogOut className="size-4" />
          {isLoggingOutAll
            ? "Cerrando sesiones..."
            : "Cerrar sesión en todos los dispositivos"}
        </button>
      </div>
    </div>
  );
}

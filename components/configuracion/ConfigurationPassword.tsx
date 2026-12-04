"use client";

import { updatePassword } from "@/actions/auth/update-password-action";
import { logoutAll } from "@/actions/auth/logout-all-action";
import { Lock, LogOut } from "lucide-react";
import React, { useActionState, useState, useTransition } from "react";
import PasswordField from "../auth/PasswordField";
import { Button, Card } from "@/components/ui/fluvi";
import { toast } from "@/src/lib/toast";
import { FluviToast } from "../ui/FluviToast";
import { useActionFeedback } from "@/src/hooks/useActionFeedback";

export default function ConfigurationPassword() {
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
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
      <Card
        title="Cambiar contraseña"
        description="Al guardarla se cerrará tu sesión actual para que vuelvas a ingresar."
        className="lg:col-span-2"
      >
        {state.errors.length > 0 && (
          <div role="alert" className="mb-4 flex flex-col gap-1 rounded-md bg-danger-soft px-4 py-3 text-xs text-danger">
            {state.errors.map((error, index) => (
              <p key={index} className="font-semibold">
                {error}
              </p>
            ))}
          </div>
        )}

        <form action={dispatch} className="flex flex-col gap-4" noValidate>
          <PasswordField
            label="Contraseña actual"
            id="currentPassword"
            name="current_password"
            autoComplete="current-password"
            required
          />
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <PasswordField
              label="Nueva contraseña"
              id="newPassword"
              name="password"
              autoComplete="new-password"
              minLength={8}
              required
              help="Mínimo 8 caracteres."
            />
            <PasswordField
              label="Confirmar nueva contraseña"
              id="confirmPassword"
              name="password_confirmation"
              autoComplete="new-password"
              minLength={8}
              required
            />
          </div>

          <div className="flex justify-end">
            <Button type="submit" loading={isPending} disabled={isLoggingOutAll} icon={<Lock className="size-4" />}>
              {isPending ? "Actualizando..." : "Actualizar contraseña"}
            </Button>
          </div>
        </form>
      </Card>

      <Card
        title="Sesiones activas"
        description="Cierra tu sesión en todos los dispositivos y navegadores donde tu cuenta esté abierta. Tendrás que volver a iniciar sesión."
        className="lg:self-start"
      >
        {logoutAllError && (
          <div role="alert" className="mb-4 rounded-md bg-danger-soft px-4 py-3 text-xs font-semibold text-danger">
            {logoutAllError}
          </div>
        )}

        <Button
          type="button"
          variant="secondary"
          onClick={handleLogoutAll}
          disabled={isLoggingOutAll || isPending}
          icon={<LogOut className="size-4" />}
          fullWidth
          className="text-danger"
        >
          {isLoggingOutAll ? "Cerrando sesiones..." : "Cerrar sesión en todos los dispositivos"}
        </Button>
      </Card>
    </div>
  );
}

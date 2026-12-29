"use client";

import { useActionState } from "react";
import { authenticate } from "@/actions/auth/authenticate-user-action";
import Link from "next/link";
import { Mail } from "lucide-react";
import { useActionFeedback } from "@/src/hooks/useActionFeedback";
import { Button, TextField } from "@/components/ui/fluvi";
import PasswordField from "./PasswordField";
import DeactivatedNotice from "./DeactivatedNotice";

export default function LoginForm({ loginCode }: { loginCode?: string | null }) {
  const [state, dispatch, isPending] = useActionState(authenticate, {
    errors: [],
    data: {
      email: "",
    },
  });

  // Cuenta desactivada (403 del backend): aviso fijo con el enlace a soporte en vez de un toast.
  const isDeactivated = state.errors.some((e) => /desactivad/i.test(e));
  useActionFeedback(state, { errorToast: !isDeactivated });

  return (
    <form action={dispatch} className="flex w-full flex-col gap-4" noValidate>
      {isDeactivated && <DeactivatedNotice />}
      {loginCode && <input type="hidden" name="loginCode" value={loginCode} />}
      <TextField
        label="Correo"
        id="email"
        type="text"
        name="email"
        placeholder="tucorreo@ejemplo.com"
        autoComplete="email"
        icon={<Mail className="size-4" />}
        defaultValue={state.data.email}
      />

      <div className="flex flex-col gap-1.5">
        <PasswordField
          label="Contraseña"
          id="password"
          name="password"
          placeholder="••••••••"
          autoComplete="current-password"
        />
        <Link
          href="/auth/forgot-password"
          className="self-end text-xs font-bold text-brand-primary hover:text-brand-hover"
        >
          ¿Olvidaste tu contraseña?
        </Link>
      </div>

      <Button type="submit" size="lg" fullWidth loading={isPending}>
        {isPending ? "Cargando..." : "Iniciar sesión"}
      </Button>
    </form>
  );
}

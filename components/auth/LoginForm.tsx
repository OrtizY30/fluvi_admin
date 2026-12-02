"use client";

import { useActionState, useState } from "react";
import { authenticate } from "@/actions/auth/authenticate-user-action";
import Link from "next/link";
import { Mail } from "lucide-react";
import { useActionFeedback } from "@/src/hooks/useActionFeedback";
import { Button, TextField } from "@/components/ui/fluvi";
import PasswordField from "./PasswordField";

export default function LoginForm() {
  const [checkTyC, setCheckTyC] = useState(false);
  const [state, dispatch, isPending] = useActionState(authenticate, {
    errors: [],
    data: {
      email: "",
    },
  });

  useActionFeedback(state);

  return (
    <form action={dispatch} className="flex w-full flex-col gap-4" noValidate>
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

      <label htmlFor="tyc" className="flex cursor-pointer items-center gap-2 text-sm text-ink-secondary">
        <input
          onChange={(e) => setCheckTyC(e.target.checked)}
          className="size-4 rounded-xs accent-brand-primary"
          title="Términos y condiciones"
          type="checkbox"
          name="tyc"
          id="tyc"
        />
        Acepto los términos y condiciones
      </label>

      <Button type="submit" size="lg" fullWidth loading={isPending} disabled={!checkTyC}>
        {isPending ? "Cargando..." : "Iniciar sesión"}
      </Button>
    </form>
  );
}

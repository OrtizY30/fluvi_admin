"use client";

import { resetPassword } from "@/actions/auth/reset-password-action";
import { useActionState } from "react";
import { toast } from "react-toastify";
import { FluviToast } from "../ui/FluviToast";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useActionFeedback } from "@/src/hooks/useActionFeedback";
import { Button } from "@/components/ui/fluvi";
import PasswordField from "./PasswordField";

export default function ResetPasswordForm({
  email,
  token,
}: {
  email: string;
  token: string;
}) {
  const router = useRouter();
  const resetPasswordWithData = resetPassword.bind(null, email, token);
  const [state, dispatch, isPending] = useActionState(resetPasswordWithData, {
    errors: [],
    success: "",
    data: {
      password: "",
      password_confirmation: "",
    },
  });

  useActionFeedback(state, {
    successToast: false,
    onSuccess: (nextState) => {
      toast.success(<FluviToast type="success" msg={nextState.success} />, {
        onClose: () => {
          router.push("/auth/login");
        },
        onClick: () => {
          router.push("/auth/login");
        },
      });
    },
  });

  const expiredError = state.errors.find((err) => /venci[oó]|expir/i.test(err));

  return (
    <form action={dispatch} className="flex flex-col gap-4" noValidate>
      {expiredError && (
        <div role="alert" className="rounded-md bg-warning-soft px-4 py-3 text-center text-sm font-semibold text-warning">
          <p>{expiredError}</p>
          <Link
            href="/auth/forgot-password"
            className="mt-3 inline-flex h-11 w-full items-center justify-center rounded-md bg-brand-primary px-4 text-sm font-bold text-white shadow-card transition-colors hover:bg-brand-hover"
          >
            Solicitar un nuevo código
          </Link>
        </div>
      )}

      <PasswordField
        label="Nueva contraseña"
        placeholder="Contraseña"
        name="password"
        autoComplete="new-password"
        defaultValue={state.data.password}
      />

      <PasswordField
        label="Repetir contraseña"
        id="password_confirmation"
        placeholder="Repite la contraseña"
        name="password_confirmation"
        autoComplete="new-password"
        defaultValue={state.data.password_confirmation}
      />

      <Button type="submit" size="lg" fullWidth loading={isPending}>
        {isPending ? "Cargando..." : "Cambiar contraseña"}
      </Button>
    </form>
  );
}

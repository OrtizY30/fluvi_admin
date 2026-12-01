"use client";

import { resetPassword } from "@/actions/auth/reset-password-action";
import { useActionState } from "react";
import { toast } from "react-toastify";
import { FluviToast } from "../ui/FluviToast";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useActionFeedback } from "@/src/hooks/useActionFeedback";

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
    <form action={dispatch} className="p-4 space-y-5" noValidate>
      {expiredError && (
        <div
          role="alert"
          className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-center text-sm font-medium text-amber-900"
        >
          <p>{expiredError}</p>
          <Link
            href="/auth/forgot-password"
            className="mt-3 inline-block w-full rounded-lg bg-brand-primary px-4 py-2 text-center text-sm font-semibold text-white transition-colors hover:bg-red-800"
          >
            Solicitar un nuevo código
          </Link>
        </div>
      )}

      <div className="flex flex-col gap-5">
        <label className="font-bold text-lg">Nueva contraseña</label>

        <input
          type="password"
          placeholder="Contraseña"
          className="w-full border border-gray-300 p-3 rounded-lg"
          name="password"
          defaultValue={state.data.password}
        />
      </div>

      <div className="flex flex-col gap-5">
        <label className="font-bold text-lg">Repetir contraseña</label>

        <input
          id="password_confirmation"
          type="password"
          placeholder="Repite contraseña"
          className="w-full border border-gray-300 p-3 rounded-lg"
          name="password_confirmation"
          defaultValue={state.data.password_confirmation}
        />
      </div>

      <input
        disabled={isPending}
        type="submit"
        value={isPending ? "Cargando..." : "Cambiar Contraseña"}
        className={`
            bg-brand-primary
            ${isPending ? "opacity-50 cursor-not-allowed" : ""}
            hover:bg-red-800
            w-full
            p-2
            rounded-lg
            text-white
            font-semibold
            text-sm sm:text-base
            cursor-pointer
          `}
      />
    </form>
  );
}

"use client";

import { forgotPassword } from "@/actions/auth/forgot-password-action";
import { useActionState } from "react";
import { useRouter } from "next/navigation";
import { useActionFeedback } from "@/src/hooks/useActionFeedback";
import { Mail } from "lucide-react";
import { Button, TextField } from "@/components/ui/fluvi";

type ActionStateType = {
  errors: string[];
  success: string;
  data: { email: string };
};
const initialState: ActionStateType = {
  errors: [],
  success: "",
  data: {
    email: "",
  },
};

export default function ForgotPasswordForm() {
  const router = useRouter();
  const [state, dispatch, isPending] = useActionState(
    forgotPassword,
    initialState
  );

  useActionFeedback(state, {
    onSuccess: (nextState) => {
      const form = document.querySelector("form");
      form?.reset();
      const emailParam = nextState.data?.email
        ? `?email=${encodeURIComponent(nextState.data.email)}`
        : "";
      router.push(`/auth/new-password${emailParam}`);
    },
  });

  return (
    <form action={dispatch} className="flex w-full flex-col gap-5" noValidate>
      <TextField
        label="Correo"
        type="email"
        placeholder="tucorreo@ejemplo.com"
        name="email"
        autoComplete="email"
        icon={<Mail className="size-4" />}
        defaultValue={state.data?.email || ""}
      />

      <Button type="submit" size="lg" fullWidth loading={isPending}>
        {isPending ? "Cargando..." : "Enviar código"}
      </Button>
    </form>
  );
}

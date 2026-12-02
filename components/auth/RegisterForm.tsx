"use client";

import { useActionState } from "react";
import {
  ActionStateType,
  register,
} from "@/actions/auth/create-account-action";
import { toast } from "react-toastify";
import { FluviToast } from "../ui/FluviToast";
import { useRouter } from "next/navigation";
import PhoneInput from "react-phone-number-input";
import "react-phone-number-input/style.css";
import CountrySelect from "../ui/CountrySelect";
import { Mail } from "lucide-react";
import { Button, TextField } from "@/components/ui/fluvi";
import PasswordField from "./PasswordField";
import { useActionFeedback } from "@/src/hooks/useActionFeedback";

const initialState: ActionStateType = {
  errors: [],
  success: "",
  data: {
    name: "",
    email: "",
    password: "",
    password_confirmation: "",
    subscriptionType: "",
    phone: "",
    country: "",
  },
};

export default function RegisterForm() {
  const router = useRouter();
  const [state, dispatch, isPending] = useActionState(register, initialState);

  useActionFeedback(state, {
    successToast: false,
    onSuccess: (nextState) => {
      toast.success(<FluviToast type="success" msg={nextState.success} />, {
        autoClose: 3000,
      });
      const emailParam = nextState.registeredEmail
        ? `?email=${encodeURIComponent(nextState.registeredEmail)}`
        : "";
      router.push(`/auth/confirm-account${emailParam}`);
    },
  });

  return (
    <form className="flex w-full flex-col gap-4" noValidate action={dispatch}>
      <TextField
        label="Nombre del negocio"
        id="name"
        type="text"
        name="name"
        placeholder="Ej: La Esquina Burger"
        defaultValue={state.data.name}
      />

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

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <PasswordField
          label="Contraseña"
          id="password"
          name="password"
          placeholder="••••••••"
          autoComplete="new-password"
          defaultValue={state.data.password}
        />
        <PasswordField
          label="Repetir contraseña"
          id="password_confirmation"
          name="password_confirmation"
          placeholder="••••••••"
          autoComplete="new-password"
          defaultValue={state.data.password_confirmation}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label className="text-[13px] font-bold text-ink" htmlFor="phone">
          Teléfono
        </label>
        <PhoneInput
          id="phone"
          name="phone"
          defaultCountry="CO"
          international
          defaultValue={state.data.phone}
          className="flex h-11 w-full items-center rounded-sm border border-line-strong bg-surface-card px-3 text-base text-ink shadow-soft focus-within:border-brand-primary focus-within:shadow-focus [&_input]:bg-transparent [&_input]:outline-none"
          onChange={() => {}}
        />
      </div>

      <CountrySelect defaultValue={state.data.country || ""} name="country" />

      <Button type="submit" size="lg" fullWidth loading={isPending}>
        {isPending ? "Cargando..." : "Crear mi cuenta"}
      </Button>
    </form>
  );
}

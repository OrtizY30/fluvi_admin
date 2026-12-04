"use client";

import { validateToken } from "@/actions/auth/validate-token-action";
import { PinInput, PinInputField } from "@chakra-ui/pin-input";
import {
  Dispatch,
  SetStateAction,
  startTransition,
  useActionState,
  useEffect,
  useState,
} from "react";
import { toast } from "react-toastify";
import { FluviToast } from "../ui/FluviToast";
import Link from "next/link";
import { useActionFeedback } from "@/src/hooks/useActionFeedback";

type ValidateTokenFormProps = {
  email: string;
  setEmail: Dispatch<SetStateAction<string>>;
  showEmailInput: boolean;
  setIsValidToken: Dispatch<SetStateAction<boolean>>;
  token: string;
  setToken: Dispatch<SetStateAction<string>>;
  autoSubmit?: boolean;
};

export default function ValidateTokenForm({
  email,
  setEmail,
  showEmailInput,
  setIsValidToken,
  token,
  setToken,
  autoSubmit = false,
}: ValidateTokenFormProps) {
  // Con el código del correo, se valida solo al abrir la página.
  const [isComplete, setIsComplete] = useState(autoSubmit);

  const validateTokenInput = validateToken.bind(null, email, token);
  const [state, dispatch, isPending] = useActionState(validateTokenInput, {
    errors: [],
    success: "",
  });

  const expiredError = state.errors.find((err) => /venci[oó]|expir/i.test(err));

  useEffect(() => {
    if (isComplete) {
      if (!email.trim()) {
        toast.error(
          <FluviToast
            type="error"
            msg="Ingresa tu correo electrónico para validar el código"
          />
        );
        setIsComplete(false);
        return;
      }
      startTransition(() => {
        dispatch();
      });
      setIsComplete(false);
    }
  }, [isComplete, email, dispatch]);

  useActionFeedback(state, {
    onSuccess: () => {
      setIsValidToken(true);
    },
  });

  const handleChange = (value: string) => {
    setToken(value);
    setIsComplete(false);
  };

  const handleComplete = () => {
    setIsComplete(true);
  };

  const handleManualSubmit = () => {
    if (!email.trim()) {
      toast.error(
        <FluviToast
          type="error"
          msg="Ingresa tu correo electrónico para validar el código"
        />
      );
      return;
    }
    startTransition(() => {
      dispatch();
    });
  };

  return (
    <>
      <p className="text-center text-sm text-ink-secondary">
        Ingresa el código de 6 dígitos que recibiste <span className="font-bold text-ink">por correo</span>.
      </p>

      {showEmailInput ? (
        <div className="flex flex-col gap-1.5">
          <label htmlFor="reset-email" className="text-[13px] font-bold text-ink">
            Correo electrónico
          </label>
          <input
            id="reset-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="tucorreo@ejemplo.com"
            className="h-11 w-full rounded-sm border border-line-strong bg-surface-card px-3 text-sm text-ink shadow-soft placeholder:text-ink-disabled focus:border-brand-primary focus:shadow-focus focus:outline-none"
          />
        </div>
      ) : (
        <p className="text-center text-xs text-ink-secondary">
          Si <span className="font-bold text-ink">{email}</span> está registrado,
          ingresa el código que enviamos.
        </p>
      )}

      <div className="my-2 flex justify-center gap-2 sm:gap-3">
        <PinInput
          value={token}
          onChange={handleChange}
          onComplete={handleComplete}
        >
          <PinInputField className="h-14 w-11 rounded-sm border border-line-strong bg-surface-card text-center text-lg font-bold text-ink shadow-soft focus:border-brand-primary focus:shadow-focus focus:outline-none" />
          <PinInputField className="h-14 w-11 rounded-sm border border-line-strong bg-surface-card text-center text-lg font-bold text-ink shadow-soft focus:border-brand-primary focus:shadow-focus focus:outline-none" />
          <PinInputField className="h-14 w-11 rounded-sm border border-line-strong bg-surface-card text-center text-lg font-bold text-ink shadow-soft focus:border-brand-primary focus:shadow-focus focus:outline-none" />
          <PinInputField className="h-14 w-11 rounded-sm border border-line-strong bg-surface-card text-center text-lg font-bold text-ink shadow-soft focus:border-brand-primary focus:shadow-focus focus:outline-none" />
          <PinInputField className="h-14 w-11 rounded-sm border border-line-strong bg-surface-card text-center text-lg font-bold text-ink shadow-soft focus:border-brand-primary focus:shadow-focus focus:outline-none" />
          <PinInputField className="h-14 w-11 rounded-sm border border-line-strong bg-surface-card text-center text-lg font-bold text-ink shadow-soft focus:border-brand-primary focus:shadow-focus focus:outline-none" />
        </PinInput>
      </div>

      {state.errors.length > 0 && (
        <div
          role="alert"
          className={`rounded-md px-4 py-3 text-center text-sm font-semibold ${
            expiredError ? "bg-warning-soft text-warning" : "bg-danger-soft text-danger"
          }`}
        >
          <p>{expiredError ?? state.errors[0]}</p>
          {expiredError && (
            <Link
              href="/auth/forgot-password"
              className="mt-3 inline-flex h-11 w-full items-center justify-center rounded-md bg-brand-primary px-4 text-sm font-bold text-white shadow-card transition-colors hover:bg-brand-hover"
            >
              Solicitar un nuevo código
            </Link>
          )}
        </div>
      )}

      {showEmailInput && (
        <button
          type="button"
          onClick={handleManualSubmit}
          disabled={isPending || token.length !== 6}
          className="inline-flex h-11 w-full cursor-pointer items-center justify-center rounded-md bg-brand-primary text-sm font-bold text-white shadow-card transition-colors hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-45"
        >
          {isPending ? "Validando..." : "Validar código"}
        </button>
      )}

      {!expiredError && (
        <div className="border-t border-line pt-4 text-center">
          <Link
            href="/auth/forgot-password"
            className="text-sm font-bold text-brand-primary hover:text-brand-hover"
          >
            Solicitar un nuevo código
          </Link>
        </div>
      )}
    </>
  );
}

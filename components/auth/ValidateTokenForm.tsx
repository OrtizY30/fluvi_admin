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
};

export default function ValidateTokenForm({
  email,
  setEmail,
  showEmailInput,
  setIsValidToken,
  token,
  setToken,
}: ValidateTokenFormProps) {
  const [isComplete, setIsComplete] = useState(false);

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
      <p className="text-md text-brand-primary text-center font-semibold">
        Ingresa el código que recibiste
        <span className="text-white bg-brand-primary p-1 rounded-md ml-1">
          por email
        </span>
      </p>

      {showEmailInput ? (
        <div className="flex flex-col gap-1.5">
          <label htmlFor="reset-email" className="text-sm font-bold text-gray-700">
            Correo electrónico
          </label>
          <input
            id="reset-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="tucorreo@ejemplo.com"
            className="w-full border border-gray-300 bg-white text-gray-800 p-2.5 rounded-lg text-sm focus:outline-none"
          />
        </div>
      ) : (
        <p className="text-center text-xs text-gray-600">
          Si <span className="font-semibold">{email}</span> está registrado,
          ingresa el código que enviamos.
        </p>
      )}

      <div className="flex justify-center gap-3 sm:gap-5 my-6">
        <PinInput
          value={token}
          onChange={handleChange}
          onComplete={handleComplete}
        >
          <PinInputField className="w-10 h-14 text-black text-center border border-gray-300 rounded-lg bg-white" />
          <PinInputField className="w-10 h-14 text-black text-center border border-gray-300 rounded-lg bg-white" />
          <PinInputField className="w-10 h-14 text-black text-center border border-gray-300 rounded-lg bg-white" />
          <PinInputField className="w-10 h-14 text-black text-center border border-gray-300 rounded-lg bg-white" />
          <PinInputField className="w-10 h-14 text-black text-center border border-gray-300 rounded-lg bg-white" />
          <PinInputField className="w-10 h-14 text-black text-center border border-gray-300 rounded-lg bg-white" />
        </PinInput>
      </div>

      {state.errors.length > 0 && (
        <div
          role="alert"
          className={`rounded-lg border px-4 py-3 text-center text-sm font-medium ${
            expiredError
              ? "border-amber-300 bg-amber-50 text-amber-900"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          <p>{expiredError ?? state.errors[0]}</p>
          {expiredError && (
            <Link
              href="/auth/forgot-password"
              className="mt-3 inline-block w-full rounded-lg bg-brand-primary px-4 py-2 text-center text-sm font-semibold text-white transition-colors hover:bg-red-800"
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
          className="w-full bg-brand-primary hover:bg-red-800 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-2.5 rounded-lg text-sm cursor-pointer transition-colors"
        >
          {isPending ? "Validando..." : "Validar código"}
        </button>
      )}

      {!expiredError && (
        <div className="pt-2 text-center border-t border-gray-200">
          <Link
            href="/auth/forgot-password"
            className="text-sm font-semibold text-brand-primary hover:underline"
          >
            Solicitar un nuevo código
          </Link>
        </div>
      )}
    </>
  );
}

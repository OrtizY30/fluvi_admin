"use client";

import { useRouter } from "next/navigation";
import { startTransition, useActionState, useEffect, useState } from "react";
import { PinInput, PinInputField } from "@chakra-ui/pin-input";
import { confirmAccount } from "@/actions/auth/confirm-account-action";
import { resendCode } from "@/actions/auth/resend-code-action";
import { toast } from "react-toastify";
import { FluviToast } from "../ui/FluviToast";
import { useActionFeedback } from "@/src/hooks/useActionFeedback";

type ConfirmAccountFormProps = {
  initialEmail?: string;
};

export default function ConfirmAccountForm({
  initialEmail = "",
}: ConfirmAccountFormProps) {
  const router = useRouter();
  const [email, setEmail] = useState(initialEmail);
  const [isComplete, setIsComplete] = useState(false);
  const [token, setToken] = useState("");
  const [isResending, setIsResending] = useState(false);
  const [hideInlineErrors, setHideInlineErrors] = useState(false);

  const showEmailInput = !initialEmail;

  const confirmAccountWithData = confirmAccount.bind(null, email, token);
  const [state, dispatch, isPending] = useActionState(confirmAccountWithData, {
    errors: [],
    success: "",
  });

  const visibleErrors = hideInlineErrors ? [] : state.errors;
  const expiredError = visibleErrors.find((err) => /venci[oó]|expir/i.test(err));

  useEffect(() => {
    if (isComplete) {
      if (!email.trim()) {
        toast.error(
          <FluviToast
            type="error"
            msg="Ingresa tu correo electrónico para confirmar tu cuenta"
          />
        );
        setIsComplete(false);
        return;
      }
      setHideInlineErrors(false);
      startTransition(() => {
        dispatch();
      });
      setIsComplete(false);
    }
  }, [isComplete, email, dispatch]);

  useActionFeedback(state, {
    successToast: false,
    onError: () => {
      setHideInlineErrors(false);
    },
    onSuccess: (nextState) => {
      toast.success(<FluviToast type="success" msg={nextState.success} />, {
        autoClose: 3000,
        onClose: () => {
          router.push("/auth/login");
        },
      });
    },
  });

  const handleChange = (value: string) => {
    setIsComplete(false);
    setToken(value);
  };

  const handleComplete = () => {
    setIsComplete(true);
  };

  const handleManualSubmit = () => {
    if (!email.trim()) {
      toast.error(
        <FluviToast
          type="error"
          msg="Ingresa tu correo electrónico para confirmar tu cuenta"
        />
      );
      return;
    }
    startTransition(() => {
      dispatch();
    });
  };

  const handleResendCode = async () => {
    if (!email.trim()) {
      toast.error(
        <FluviToast
          type="error"
          msg="Ingresa tu correo electrónico para reenviar el código"
        />
      );
      return;
    }

    setIsResending(true);
    try {
      const result = await resendCode(email);
      if (result.errors.length > 0) {
        result.errors.forEach((error) => {
          toast.error(<FluviToast type="error" msg={error} />);
        });
      }
      if (result.success) {
        setToken("");
        setHideInlineErrors(true);
        toast.success(<FluviToast type="success" msg={result.success} />);
      }
    } catch {
      toast.error(
        <FluviToast
          type="error"
          msg="No se pudo reenviar el código. Intenta nuevamente."
        />
      );
    } finally {
      setIsResending(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-4 space-y-5 bg-surface-base border-gray-100 border shadow-xs shadow-black/50 rounded-md py-6 px-5">
      <p className="text-md text-brand-primary text-center font-semibold">
        Ingresa el código que recibiste
        <span className="text-white bg-brand-primary p-1 rounded-md ml-1">
          por email
        </span>
      </p>

      {showEmailInput ? (
        <div className="flex flex-col gap-1.5">
          <label htmlFor="confirm-email" className="text-sm font-bold text-gray-700">
            Correo electrónico
          </label>
          <input
            id="confirm-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="tucorreo@ejemplo.com"
            className="w-full border border-gray-300 bg-white text-gray-800 p-2.5 rounded-lg text-sm focus:outline-none"
          />
        </div>
      ) : (
        <p className="text-center text-xs text-gray-600">
          Código enviado a <span className="font-semibold">{email}</span>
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

      {visibleErrors.length > 0 && (
        <div
          role="alert"
          className={`rounded-lg border px-4 py-3 text-center text-sm font-medium ${
            expiredError
              ? "border-amber-300 bg-amber-50 text-amber-900"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {expiredError ?? visibleErrors[0]}
        </div>
      )}

      {showEmailInput && (
        <button
          type="button"
          onClick={handleManualSubmit}
          disabled={isPending || token.length !== 6}
          className="w-full bg-brand-primary hover:bg-red-800 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-2.5 rounded-lg text-sm cursor-pointer transition-colors"
        >
          {isPending ? "Verificando..." : "Confirmar cuenta"}
        </button>
      )}

      <div className="pt-2 text-center border-t border-gray-200">
        <button
          type="button"
          onClick={handleResendCode}
          disabled={isResending || isPending}
          className={
            expiredError
              ? "w-full bg-brand-primary hover:bg-red-800 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-2.5 rounded-lg text-sm cursor-pointer transition-colors"
              : "text-sm font-semibold text-brand-primary hover:underline disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          }
        >
          {isResending ? "Reenviando código..." : "Reenviar código"}
        </button>
      </div>
    </div>
  );
}

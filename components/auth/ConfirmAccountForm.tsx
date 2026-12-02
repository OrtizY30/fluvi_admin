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
    <div className="flex w-full flex-col gap-5">
      <p className="text-center text-sm text-ink-secondary">
        Ingresa el código de 6 dígitos que recibiste <span className="font-bold text-ink">por correo</span>.
      </p>

      {showEmailInput ? (
        <div className="flex flex-col gap-1.5">
          <label htmlFor="confirm-email" className="text-[13px] font-bold text-ink">
            Correo electrónico
          </label>
          <input
            id="confirm-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="tucorreo@ejemplo.com"
            className="h-11 w-full rounded-sm border border-line-strong bg-surface-card px-3 text-sm text-ink shadow-soft placeholder:text-ink-disabled focus:border-brand-primary focus:shadow-focus focus:outline-none"
          />
        </div>
      ) : (
        <p className="text-center text-xs text-ink-secondary">
          Código enviado a <span className="font-bold text-ink">{email}</span>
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

      {visibleErrors.length > 0 && (
        <div
          role="alert"
          className={`rounded-md px-4 py-3 text-center text-sm font-semibold ${
            expiredError ? "bg-warning-soft text-warning" : "bg-danger-soft text-danger"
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
          className="inline-flex h-11 w-full cursor-pointer items-center justify-center rounded-md bg-brand-primary text-sm font-bold text-white shadow-card transition-colors hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-45"
        >
          {isPending ? "Verificando..." : "Confirmar cuenta"}
        </button>
      )}

      <div className="border-t border-line pt-4 text-center">
        <button
          type="button"
          onClick={handleResendCode}
          disabled={isResending || isPending}
          className={
            expiredError
              ? "inline-flex h-11 w-full cursor-pointer items-center justify-center rounded-md bg-brand-primary text-sm font-bold text-white shadow-card transition-colors hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-45"
              : "cursor-pointer text-sm font-bold text-brand-primary hover:text-brand-hover disabled:cursor-not-allowed disabled:opacity-50"
          }
        >
          {isResending ? "Reenviando código..." : "Reenviar código"}
        </button>
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import ValidateTokenForm from "./ValidateTokenForm";
import ResetPasswordForm from "./ResetPasswordForm";

type PasswordResetHandlerProps = {
  initialEmail?: string;
  /** Viene del botón del correo: el código se llena y se valida solo. */
  initialCode?: string;
};

export default function PasswordRestHandler({
  initialEmail = "",
  initialCode = "",
}: PasswordResetHandlerProps) {
  const [email, setEmail] = useState(initialEmail);
  const [token, setToken] = useState(initialCode);
  const [isValidToken, setIsValidToken] = useState(false);

  return (
    <div className="flex w-full flex-col gap-5">
      {!isValidToken ? (
        <ValidateTokenForm
          email={email}
          setEmail={setEmail}
          showEmailInput={!initialEmail}
          token={token}
          setToken={setToken}
          setIsValidToken={setIsValidToken}
          autoSubmit={!!initialEmail && initialCode.length === 6}
        />
      ) : (
        <ResetPasswordForm email={email} token={token} />
      )}
    </div>
  );
}

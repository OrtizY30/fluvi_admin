"use client";

import { useState } from "react";
import ValidateTokenForm from "./ValidateTokenForm";
import ResetPasswordForm from "./ResetPasswordForm";

type PasswordResetHandlerProps = {
  initialEmail?: string;
};

export default function PasswordRestHandler({
  initialEmail = "",
}: PasswordResetHandlerProps) {
  const [email, setEmail] = useState(initialEmail);
  const [token, setToken] = useState("");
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
        />
      ) : (
        <ResetPasswordForm email={email} token={token} />
      )}
    </div>
  );
}

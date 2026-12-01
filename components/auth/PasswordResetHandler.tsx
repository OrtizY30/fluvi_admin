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
    <div className="w-full max-w-md mx-4 space-y-5 bg-surface-base border-gray-100 border shadow-xs shadow-black/50 rounded-md py-6 px-5">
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

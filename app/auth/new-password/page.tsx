import PasswordRestHandler from "@/components/auth/PasswordResetHandler";
import AuthCard from "@/components/auth/AuthCard";
import React from "react";

export default async function newPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ email?: string }>;
}) {
  const { email } = await searchParams;
  const initialEmail =
    typeof email === "string" ? email.trim().toLowerCase() : "";

  return (
    <AuthCard title="Restablece tu contraseña" subtitle="Ingresa el código que te enviamos y elige una nueva contraseña.">
      <PasswordRestHandler initialEmail={initialEmail} />
    </AuthCard>
  );
}

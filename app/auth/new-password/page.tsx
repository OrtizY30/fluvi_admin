import PasswordRestHandler from "@/components/auth/PasswordResetHandler";
import AuthCard from "@/components/auth/AuthCard";
import React from "react";

export default async function newPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ email?: string; code?: string }>;
}) {
  const { email, code } = await searchParams;
  const initialCode = typeof code === "string" && /^\d{6}$/.test(code) ? code : "";
  const initialEmail =
    typeof email === "string" ? email.trim().toLowerCase() : "";

  return (
    <AuthCard title="Restablece tu contraseña" subtitle="Ingresa el código que te enviamos y elige una nueva contraseña.">
      <PasswordRestHandler initialEmail={initialEmail} initialCode={initialCode} />
    </AuthCard>
  );
}

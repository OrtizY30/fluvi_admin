import PasswordRestHandler from "@/components/auth/PasswordResetHandler";
import Logotipo from "@/components/ui/Logotipo";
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
    <div className="flex flex-col pt-10 px-2 items-center justify-center gap-6 mx-auto w-full">
      <Logotipo />

      <h1 className="text-2xl font-black text-white">
        Reestablece tu contraseña
      </h1>

      <PasswordRestHandler initialEmail={initialEmail} />
    </div>
  );
}

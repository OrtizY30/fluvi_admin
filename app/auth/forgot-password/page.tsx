import type { Metadata } from "next";
import ForgotPasswordForm from "@/components/auth/ForgotPasswordForm";
import Link from "next/link";
import AuthCard from "@/components/auth/AuthCard";

export const metadata: Metadata = {
  title: "Fluvi - Recupera tu Contraseña",
  description:
    "¿Olvidaste tu contraseña? Recupera el acceso a tu cuenta de Fluvi y continúa gestionando tu restaurante sin interrupciones.",
  keywords: [
    "recuperar contraseña",
    "olvidé mi contraseña",
    "fluvi login",
    "restablecer contraseña restaurante",
    "gestión de menú digital",
    "fluvi acceso cuenta",
  ],
  icons: {
    icon: "/logo_fluvi.svg",
  },
};
export default function forgotPasswordPage() {
  return (
    <AuthCard
      title="¿Olvidaste tu contraseña?"
      subtitle="Escribe tu correo y te enviaremos un código para restablecerla."
      footer={
        <Link href="/auth/login" className="font-bold text-brand-primary hover:text-brand-hover">
          Volver a iniciar sesión
        </Link>
      }
    >
      <ForgotPasswordForm />
    </AuthCard>
  );
}

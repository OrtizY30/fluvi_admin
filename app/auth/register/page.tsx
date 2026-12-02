import type { Metadata } from "next";
import RegisterForm from "@/components/auth/RegisterForm";
import Link from "next/link";
import AuthCard from "@/components/auth/AuthCard";

export const metadata: Metadata = {
  title: "Fluvi | Crear Cuenta – Empieza a Vender con tu Menú Digital",
  description:
    "Regístrate en Fluvi y gestiona tu restaurante con un panel administrativo completo. Crea tu menú digital y recibe pedidos por WhatsApp fácil y rápido.",
  keywords: [
    "registro restaurante",
    "menú digital",
    "ventas por WhatsApp",
    "fluvi",
    "panel administrativo restaurante",
    "software para restaurantes",
    "crear menú digital",
  ],
  icons: {
    icon: "/logo_fluvi.svg",
  },
};

export default function RegisterPage() {
  return (
    <AuthCard
      title="Crea tu cuenta"
      subtitle="Empieza a recibir pedidos por WhatsApp con tu menú digital."
      footer={
        <>
          ¿Ya tienes una cuenta?{" "}
          <Link href="/auth/login" className="font-bold text-brand-primary hover:text-brand-hover">
            Inicia sesión
          </Link>
        </>
      }
    >
      <RegisterForm />
    </AuthCard>
  );
}

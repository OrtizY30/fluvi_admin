import type { Metadata } from "next";
import LoginForm from "@/components/auth/LoginForm";
import LoginQr from "@/components/auth/LoginQr";
import { parseLoginCode } from "@/src/lib/login-qr";
import { supportWhatsappLink } from "@/src/config/site";
import DeactivatedNotice from "@/components/auth/DeactivatedNotice";
import AuthCard, { AuthNotice } from "@/components/auth/AuthCard";

export const metadata: Metadata = {
  title: "Fluvi – Accede a tu Panel de Restaurante",
  description:
    "Ingresa a tu cuenta de Fluvi y gestiona tu menú digital, pedidos por WhatsApp y configuración del restaurante desde un solo lugar.",
  keywords: [
    "iniciar sesión restaurante",
    "login menú digital",
    "fluvi",
    "panel de control restaurante",
    "gestión de pedidos",
    "ventas por WhatsApp",
    "acceso clientes Fluvi",
  ],
  icons: {
    icon: "/logo_fluvi.svg",
  },
};
export default async function loginPage({
  searchParams,
}: {
  searchParams: Promise<{ expired?: string; reason?: string; codigo?: string }>;
}) {
  const { expired, reason, codigo } = await searchParams;
  // Escaneó el QR de un computador sin tener la sesión abierta en este teléfono
  const loginCode = parseLoginCode(codigo);
  const isExpired = expired === "1";

  const banner: { text: string; tone: "success" | "warning" } | null =
    loginCode
      ? { text: "Inicia sesión en este teléfono para aprobar el computador", tone: "warning" }
    : reason === "password-updated"
      ? { text: "Contraseña actualizada, inicia sesión de nuevo", tone: "success" }
      : reason === "registered"
        ? { text: "Tu cuenta quedó creada, inicia sesión", tone: "success" }
      : reason === "invalid-invite"
        ? { text: "Ese link de registro no es válido o ya fue usado. Pídele uno nuevo a Fluvi.", tone: "warning" }
      : reason === "logout-all"
        ? { text: "Cerraste sesión en todos los dispositivos, inicia sesión de nuevo", tone: "success" }
        : isExpired
          ? { text: "Tu sesión expiró, vuelve a iniciar sesión", tone: "warning" }
          : null;

  return (
    <AuthCard
      title="Bienvenido de nuevo"
      subtitle="Ingresa a tu panel para gestionar tu restaurante."
      aside={loginCode ? undefined : <LoginQr />}
      footer={
        <>
          ¿Aún no tienes cuenta?{" "}
          <a
            href={supportWhatsappLink("Hola, quiero crear mi cuenta en Fluvi")}
            target="_blank"
            rel="noopener noreferrer"
            className="font-bold text-brand-primary hover:text-brand-hover"
          >
            Escríbenos
          </a>
        </>
      }
    >
      {reason === "deactivated" ? (
        <DeactivatedNotice />
      ) : (
        banner && <AuthNotice tone={banner.tone}>{banner.text}</AuthNotice>
      )}
      <LoginForm loginCode={loginCode} />
    </AuthCard>
  );
}

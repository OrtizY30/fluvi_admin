import type { Metadata } from "next";
import LoginForm from "@/components/auth/LoginForm";
import Link from "next/link";
import Logotipo from "@/components/ui/Logotipo";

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
  searchParams: Promise<{ expired?: string; reason?: string }>;
}) {
  const { expired, reason } = await searchParams;
  const isExpired = expired === "1";

  const banner =
    reason === "password-updated"
      ? {
          text: "Contraseña actualizada, inicia sesión de nuevo",
          className:
            "border-emerald-300 bg-emerald-50 text-emerald-800",
        }
      : reason === "logout-all"
        ? {
            text: "Cerraste sesión en todos los dispositivos, inicia sesión de nuevo",
            className:
              "border-emerald-300 bg-emerald-50 text-emerald-800",
          }
        : isExpired
          ? {
              text: "Tu sesión expiró, vuelve a iniciar sesión",
              className:
                "border-amber-300 bg-amber-50 text-amber-800",
            }
          : null;

  return (
    <div className="flex  flex-col h-screen  items-center justify-between gap-6 mx-auto w-full">
      
        <Logotipo/>
      
      
      <div className="bg-white h-[70%] p-7 w-full max-w-md rounded-t-4xl">
        {banner && (
          <div
            role="alert"
            className={`mb-4 rounded-2xl border px-4 py-3 text-center text-sm font-semibold ${banner.className}`}
          >
            {banner.text}
          </div>
        )}
        <LoginForm />
        <nav className="flex mt-6 flex-col items-center space-y-1">
          <Link
            href="/auth/register"
            className="text-xs text-right font-bold text-gray-600 hover:underline"
          >
            ¿No tienes una cuenta?.{" "}
            <span className="text-brand-primary font-black">Regístrate</span>
          </Link>
        </nav>
      </div>
    </div>
  );
}

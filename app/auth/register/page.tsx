import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import RegisterForm from "@/components/auth/RegisterForm";
import AuthCard from "@/components/auth/AuthCard";
import { checkRegistrationLink } from "@/actions/auth/create-account-action";

export const metadata: Metadata = {
  title: "Fluvi | Crear Cuenta",
  description: "Crea tu cuenta de Fluvi con el link de registro que te enviamos.",
  robots: { index: false, follow: false },
  icons: {
    icon: "/logo_fluvi.svg",
  },
};

export const dynamic = "force-dynamic";

/**
 * El registro solo funciona con un link de Fluvi Central (?invite=...). Sin link, o con uno
 * usado/anulado, se manda al login. El correo del email de verificación trae ?email=&code=
 * para llenar el código y enviarlo solo.
 */
export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ invite?: string; email?: string; code?: string }>;
}) {
  const { invite = "", email = "", code = "" } = await searchParams;
  if (!invite) redirect("/auth/login");

  const link = await checkRegistrationLink(invite);
  if (!link.valid) redirect("/auth/login?reason=invalid-invite");

  return (
    <AuthCard
      title="Crea tu cuenta"
      subtitle="Empieza a recibir pedidos con tu menú digital."
      footer={
        <>
          ¿Ya tienes una cuenta?{" "}
          <Link href="/auth/login" className="font-bold text-brand-primary hover:text-brand-hover">
            Inicia sesión
          </Link>
        </>
      }
    >
      <RegisterForm
        invite={invite}
        verifiedEmail={link.verifiedEmail}
        initialEmail={email}
        initialCode={/^\d{6}$/.test(code) ? code : ""}
      />
    </AuthCard>
  );
}

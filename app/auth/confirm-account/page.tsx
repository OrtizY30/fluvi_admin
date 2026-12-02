import ConfirmAccountForm from "@/components/auth/ConfirmAccountForm";
import AuthCard from "@/components/auth/AuthCard";

export default async function confirmAccountPage({
  searchParams,
}: {
  searchParams: Promise<{ email?: string }>;
}) {
  const { email } = await searchParams;
  const initialEmail =
    typeof email === "string" ? email.trim().toLowerCase() : "";

  return (
    <AuthCard title="Confirma tu cuenta" subtitle="Te enviamos un código a tu correo para activar tu cuenta.">
      <ConfirmAccountForm initialEmail={initialEmail} />
    </AuthCard>
  );
}

import type { Metadata } from "next";
import LinkDevice from "@/components/link-device/LinkDevice";
import { PageContainer, PageHeader } from "@/components/ui/fluvi";
import { verifySession } from "@/src/auth/dal";
import { parseLoginCode } from "@/src/lib/login-qr";

export const metadata: Metadata = { title: "Iniciar sesión en un PC · Fluvi" };

export default async function LinkDevicePage({ searchParams }: { searchParams: Promise<{ codigo?: string }> }) {
  const { user } = await verifySession();
  const code = parseLoginCode((await searchParams).codigo);
  return (
    <div className="min-h-full flex-1 bg-surface-page">
      <PageContainer>
        <PageHeader
          title="Iniciar sesión en un PC"
          breadcrumb={{ label: "Configuración" }}
          subtitle="Entra en un computador sin escribir tu contraseña."
        />
        <LinkDevice initialCode={code} account={user.name} />
      </PageContainer>
    </div>
  );
}

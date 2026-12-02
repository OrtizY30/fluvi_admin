export const dynamic = "force-dynamic";
export const revalidate = 0;

import InfoBusiness from "@/components/configuracion/InfoBusiness";
import { PageContainer } from "@/components/ui/fluvi";
import { verifySession } from "@/src/auth/dal";
import getToken from "@/src/auth/token";
import { BranchsAPIResponseSchema } from "@/src/schemas";
import { API_URL } from "@/src/config/site";

async function getBranch() {
  try {
    const token = await getToken();
    if (!token) {
      console.warn("⚠️ No hay token disponible");
      return [];
    }

    const url = `${API_URL}/business/branch`;
    const req = await fetch(url, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store", // 👈 importante si quieres forzar que siempre se traiga fresco
    });

    if (!req.ok) {
      console.error("❌ Error en la API:", req.status, req.statusText);
      return [];
    }

    const json = await req.json();

    // Si la data no es válida, esto puede lanzar error
    const branches = BranchsAPIResponseSchema.parse(json);
    return branches;
  } catch (error) {
    console.error("❌ Error obteniendo branches:", error);
    return [];
  }
}

export default async function SettingPage() {
  const { business } = await verifySession();
  const parsedBranches = BranchsAPIResponseSchema.safeParse(business?.branches);
  const branches = parsedBranches.success
    ? parsedBranches.data
    : await getBranch();
  return (
    <div className="min-h-full flex-1 overflow-y-auto bg-surface-page pb-16 md:pb-0">
      <PageContainer>
        <InfoBusiness branches={branches} />
      </PageContainer>
    </div>
  );
}

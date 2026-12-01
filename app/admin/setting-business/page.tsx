export const dynamic = "force-dynamic";
export const revalidate = 0;

import HeaderSetting from "@/components/configuracion/HeaderSetting";
import InfoBusiness from "@/components/configuracion/InfoBusiness";
import { verifySession } from "@/src/auth/dal";
import getToken from "@/src/auth/token";
import { BranchsAPIResponseSchema } from "@/src/schemas";

async function getBranch() {
  try {
    const token = await getToken();
    if (!token) {
      console.warn("⚠️ No hay token disponible");
      return [];
    }

    const url = `${process.env.NEXT_PUBLIC_API_URL}/business/branch`;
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
    <div className="flex-1 pb-10 min-h-full bg-surface-base overflow-y-auto">
      <HeaderSetting />
      <InfoBusiness branches={branches} />
    </div>
  );
}

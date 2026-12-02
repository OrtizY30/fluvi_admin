import StoreList from "@/components/tiendas/StoreList";
import { verifySession } from "@/src/auth/dal";
import getToken from "@/src/auth/token";
import { BranchsAPIResponseSchema } from "@/src/schemas";
import { PageContainer } from "@/components/ui/fluvi";
import { API_URL } from "@/src/config/site";

async function getBranch() {
  const token = await getToken();
  const url = `${API_URL}/business/branch`;

  const req = await fetch(url, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const json = await req.json();

  const branches = BranchsAPIResponseSchema.parse(json);
  return branches;
}

// Gestión de tiendas (movida desde /admin/pedidos; mismos datos y acciones).
export default async function TiendasPage() {
  const { business } = await verifySession();
  const parsedBranches = BranchsAPIResponseSchema.safeParse(business?.branches);
  const branches = parsedBranches.success ? parsedBranches.data : await getBranch();

  return (
    <div className="min-h-full bg-surface-page">
      <PageContainer>
        <StoreList branches={branches} />
      </PageContainer>
    </div>
  );
}

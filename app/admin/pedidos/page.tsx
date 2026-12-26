import PaymentMethod from "@/components/pedidos/PaymentMethod";
import DeliverySettings from "@/components/pedidos/DeliverySettings";
import getToken from "@/src/auth/token";
import { BranchsAPIResponseSchema, DeliveryConfigSchema, MethodsApiResponse } from "@/src/schemas";
import { PageContainer } from "@/components/ui/fluvi";
import { API_URL } from "@/src/config/site";

async function apiGet(path: string) {
  const token = await getToken();
  const req = await fetch(`${API_URL}${path}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    cache: "no-store",
  });
  return req.json();
}

// Métodos de pago y domicilio. La gestión de tiendas se movió a /admin/tiendas.
export default async function pedidosPage() {
  const [methodsJson, deliveryJson, branchesJson] = await Promise.all([
    apiGet("/business/payment-method"),
    apiGet("/business/delivery"),
    apiGet("/business/branch"),
  ]);
  const methods = MethodsApiResponse.parse(methodsJson);
  const delivery = DeliveryConfigSchema.safeParse(deliveryJson);
  const branches = BranchsAPIResponseSchema.safeParse(branchesJson);

  return (
    <div className="min-h-full bg-surface-page">
      <PageContainer>
        <PaymentMethod methods={methods} />
        {delivery.success ? (
          <div className="mt-5 lg:max-w-[calc(100%-340px)]">
            <DeliverySettings config={delivery.data} branches={branches.success ? branches.data : []} />
          </div>
        ) : null}
      </PageContainer>
    </div>
  );
}

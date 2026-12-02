import PaymentMethod from "@/components/pedidos/PaymentMethod";
import getToken from "@/src/auth/token";
import { MethodsApiResponse } from "@/src/schemas";
import { PageContainer } from "@/components/ui/fluvi";
import { API_URL } from "@/src/config/site";

async function getMethods() {
  const token = await getToken();
  const url = `${API_URL}/business/payment-method`;

  const req = await fetch(url, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const json = await req.json();

  const methods = MethodsApiResponse.parse(json);
  return methods;
}

// Métodos de pago. La gestión de tiendas se movió a /admin/tiendas.
export default async function pedidosPage() {
  const methods = await getMethods();
  return (
    <div className="min-h-full bg-surface-page">
      <PageContainer>
        <PaymentMethod methods={methods} />
      </PageContainer>
    </div>
  );
}

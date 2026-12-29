import OrderList from "@/components/orders/OrderList";
import { getOrders } from "@/actions/orders/order-actions";
import { PageContainer } from "@/components/ui/fluvi";
import getToken from "@/src/auth/token";
import { API_URL } from "@/src/config/site";
import { MethodsApiResponse, type MethodsApiResponseType } from "@/src/schemas";

/** Datos de pago para el mensaje de "Pedir comprobante". Si fallan, el mensaje sale sin la cuenta. */
async function getPaymentMethods(): Promise<MethodsApiResponseType> {
  try {
    const token = await getToken();
    const res = await fetch(`${API_URL}/business/payment-method`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    return res.ok ? MethodsApiResponse.parse(await res.json()) : [];
  } catch {
    return [];
  }
}

export default async function OrderListPage() {
  const [result, paymentMethods] = await Promise.all([getOrders({ view: "active" }), getPaymentMethods()]);
  const initialOrders = "orders" in result ? result.orders : [];
  const initialError = "error" in result ? result.error : null;

  return (
    <div className="min-h-full bg-surface-page">
      <PageContainer>
        <OrderList initialOrders={initialOrders} initialError={initialError} paymentMethods={paymentMethods} />
      </PageContainer>
    </div>
  );
}

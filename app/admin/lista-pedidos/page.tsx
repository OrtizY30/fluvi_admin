import OrderList from "@/components/orders/OrderList";
import { getOrders } from "@/actions/orders/order-actions";
import { PageContainer } from "@/components/ui/fluvi";
import { getPaymentMethods } from "@/src/data/payment-methods";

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

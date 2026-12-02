import OrderList from "@/components/orders/OrderList";
import { getOrders } from "@/actions/orders/order-actions";
import { PageContainer } from "@/components/ui/fluvi";

export default async function OrderListPage() {
  const result = await getOrders({ view: "active" });
  const initialOrders = "orders" in result ? result.orders : [];
  const initialError = "error" in result ? result.error : null;

  return (
    <div className="min-h-full bg-surface-page">
      <PageContainer>
        <OrderList initialOrders={initialOrders} initialError={initialError} />
      </PageContainer>
    </div>
  );
}

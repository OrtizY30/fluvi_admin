import OrderList from "@/components/orders/OrderList";
import { getOrders } from "@/actions/orders/order-actions";

export default async function OrderListPage() {
  const result = await getOrders({ view: "active" });
  const initialOrders = "orders" in result ? result.orders : [];
  const initialError = "error" in result ? result.error : null;

  return (
    <div className="flex-1 p-10 h-screen bg-surface-base overflow-auto">
      <OrderList initialOrders={initialOrders} initialError={initialError} />
    </div>
  );
}

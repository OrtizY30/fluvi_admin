import { getActiveOrders } from "./data";
import LiveOrdersList from "./LiveOrdersList";

export default async function ActiveOrdersCard({ country }: { country: string }) {
  const orders = await getActiveOrders();
  return <LiveOrdersList initialOrders={orders} country={country} />;
}

import { getTodaySummary } from "./data";
import SalesByHourChart from "./SalesByHourChart";

export default async function SalesByHourCard({ country }: { country: string }) {
  const summary = await getTodaySummary();
  return <SalesByHourChart initialOrders={summary ? summary.orders : null} country={country} />;
}

import FinancesDashboard from "@/components/finanzas/FinancesDashboard";
import { PageContainer } from "@/components/ui/fluvi";

export default function FinanzasPage() {
  return (
    <div className="flex flex-1 flex-col overflow-y-auto bg-surface-page pb-16 md:pb-0">
      <PageContainer>
        <FinancesDashboard />
      </PageContainer>
    </div>
  );
}

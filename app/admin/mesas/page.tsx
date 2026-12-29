import TablesView from "@/components/tables/TablesView";
import { getTables } from "@/actions/tables/table-actions";
import { PageContainer } from "@/components/ui/fluvi";
import { verifySession } from "@/src/auth/dal";
import { getPaymentMethods } from "@/src/data/payment-methods";
import { BranchsAPIResponseSchema } from "@/src/schemas";

export default async function TablesPage() {
  const [{ business, categories }, tables, paymentMethods] = await Promise.all([
    verifySession(),
    getTables(),
    getPaymentMethods(),
  ]);
  const branches = BranchsAPIResponseSchema.safeParse(business?.branches);

  return (
    <div className="min-h-full bg-surface-page">
      <PageContainer>
        <TablesView
          initialTables={tables.ok ? tables.data : []}
          initialError={tables.ok ? null : tables.error}
          branches={branches.success ? branches.data : []}
          categories={categories}
          paymentMethods={paymentMethods}
        />
      </PageContainer>
    </div>
  );
}

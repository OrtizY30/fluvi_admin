import MovementsView from "@/components/inventory/MovementsView";
import { getIngredients } from "@/actions/inventory/ingredients-actions";
import { PageContainer } from "@/components/ui/fluvi";

export default async function MovementsPage({
  searchParams,
}: {
  searchParams: Promise<{ insumo?: string }>;
}) {
  const [ingredients, params] = await Promise.all([getIngredients(), searchParams]);
  const initialId = params.insumo ? Number(params.insumo) : null;

  return (
    <div className="min-h-full bg-surface-page">
      <PageContainer>
        <MovementsView
          ingredients={ingredients}
          initialIngredientId={Number.isFinite(initialId) ? initialId : null}
        />
      </PageContainer>
    </div>
  );
}

import IngredientList from "@/components/inventory/IngredientList";
import { getIngredients } from "@/actions/inventory/ingredients-actions";
import { PageContainer } from "@/components/ui/fluvi";

export default async function InventoryPage() {
  const ingredients = await getIngredients();

  return (
    <div className="min-h-full bg-surface-page">
      <PageContainer>
        <IngredientList ingredients={ingredients} />
      </PageContainer>
    </div>
  );
}

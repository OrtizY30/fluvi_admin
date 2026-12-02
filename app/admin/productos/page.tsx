import ProductContainer from "@/components/products/ProductContainer";
import { verifySession } from "@/src/auth/dal";

export default async function ProductsPage() {
  const { categories } = await verifySession();

  return (
    <div className="min-h-full flex-1 bg-surface-page">
      <ProductContainer categories={categories} />
    </div>
  );
}

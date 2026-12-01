import ProductContainer from "@/components/products/ProductContainer";
import { verifySession } from "@/src/auth/dal";

export default async function ProductsPage() {
  const { categories } = await verifySession();

  return (
    <div className="flex-1   flex  flex-col ">
      <ProductContainer categories={categories} />
    </div>
  );
}

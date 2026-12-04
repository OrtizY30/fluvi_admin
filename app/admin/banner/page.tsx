import BannerContent from "@/components/banner/BannerContent";
import { PageContainer } from "@/components/ui/fluvi";
import React from "react";
import { verifySession } from "@/src/auth/dal";

export const dynamic = "force-dynamic";

export default async function BannerPage() {
  const { categories } = await verifySession();
  // Productos que se pueden abrir al tocar el banner, agrupados por categoría.
  const productGroups = (categories ?? [])
    .map((category) => ({
      name: category.name,
      products: (category.products ?? []).map((p) => ({ id: p.id, name: p.name })),
    }))
    .filter((group) => group.products.length > 0);

  return (
    <div className="min-h-full flex-1 bg-surface-page">
      <PageContainer>
        <BannerContent productGroups={productGroups} />
      </PageContainer>
    </div>
  );
}

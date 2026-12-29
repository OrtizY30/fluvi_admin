import OffersView from "@/components/offers/OffersView";
import { getOffers } from "@/actions/offers/offer-actions";
import { PageContainer } from "@/components/ui/fluvi";

export default async function OffersPage() {
  const res = await getOffers();
  return (
    <div className="min-h-full bg-surface-page">
      <PageContainer>
        <OffersView initial={res.ok ? res.data : null} initialError={res.ok ? null : res.error} />
      </PageContainer>
    </div>
  );
}

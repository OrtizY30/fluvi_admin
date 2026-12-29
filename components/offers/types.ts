type OfferProduct = { id: number; name: string; image: string | null; price: number | null; discount: number };

export type Offer = {
  id: number;
  productId: number;
  price: number;
  cost: number;
  suggestedPrice: number;
  appliedPrice: number | null;
  daysIdle: number;
  resolvedAt: string | null;
  product: OfferProduct;
};

export type OffersData = {
  pending: Offer[];
  applied: (Offer & { sold: number })[];
  costFactor: number;
  offersEmail: boolean;
  offersReviewedAt: string | null;
};

export type OffersSummary = {
  pending: { id: number; daysIdle: number; price: number; suggestedPrice: number; product: { name: string } }[];
  unseen: number;
};

export type OfferReview = { created: number; pending: number; withoutRecipe: number };

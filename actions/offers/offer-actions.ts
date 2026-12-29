"use server";

import { revalidatePath } from "next/cache";
import { apiAction } from "@/src/lib/api-action";
import type { OfferReview, OffersData, OffersSummary } from "@/components/offers/types";

type Message = { message: string };

export async function getOffers() {
  return apiAction<OffersData>("GET", "/offers");
}

export async function getOffersSummary() {
  return apiAction<OffersSummary>("GET", "/offers/summary");
}

export async function markOffersSeen() {
  return apiAction<Message>("POST", "/offers/seen");
}

export async function reviewOffersNow() {
  return apiAction<OfferReview>("POST", "/offers/review");
}

export async function setOffersEmail(email: boolean) {
  return apiAction<Message>("PUT", "/offers/settings", { email });
}

export async function applyOffer(id: number, price?: number) {
  const res = await apiAction<Message>("POST", `/offers/${Number(id)}/apply`, price === undefined ? {} : { price });
  if (res.ok) revalidatePath("/admin/productos");
  return res;
}

export async function dismissOffer(id: number) {
  return apiAction<Message>("POST", `/offers/${Number(id)}/dismiss`);
}

export async function endOffer(id: number) {
  const res = await apiAction<Message>("POST", `/offers/${Number(id)}/end`);
  if (res.ok) revalidatePath("/admin/productos");
  return res;
}

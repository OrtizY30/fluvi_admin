import "server-only";

import { cache } from "react";
import { redirect } from "next/navigation";
import {
  UserSchema,
  ModifierGroupsArrayAPIResponseSchema,
  HorariesApiResponseSchema,
  businessSchema,
  SocialMediaApiResponseSchema,
  CategoriesAPIResponseSchema,
  SessionPlanSchema,
  type SessionPlan,
} from "../schemas";
import getToken from "./token";
import { apiFetch, readJsonSafe } from "../lib/api";

export const verifySession = cache(async () => {
  const token = await getToken();

  if (!token) {
    redirect("/auth/login");
  }

  const sessionReq = await apiFetch("/auth/session", { cache: "no-store" });
  const sessionJson = await readJsonSafe(sessionReq);

  if (!sessionReq.ok || !sessionJson || typeof sessionJson !== "object") {
    redirect("/auth/login");
  }

  const {
    user: userJson,
    plan: planJson,
    business: businessJson,
    modifierGroups: modifiersJson,
    horary: horariesJson,
    social: socialMediaJson,
    categories: categoriesJson,
  } = sessionJson as {
    user?: unknown;
    plan?: unknown;
    business?: unknown;
    modifierGroups?: unknown;
    horary?: unknown;
    social?: unknown;
    categories?: unknown;
  };

  const parsedUser = UserSchema.safeParse(userJson);

  if (!parsedUser.success) {
    redirect("/auth/login");
  }

  const parsedBusiness = businessSchema.safeParse(businessJson);
  if (!parsedBusiness.success) {
    console.error("Error al parsear business:", parsedBusiness.error);
  }

  const parsedModifiers =
    ModifierGroupsArrayAPIResponseSchema.safeParse(modifiersJson);
  if (!parsedModifiers.success) {
    console.error("Error al parsear modifiers:", parsedModifiers.error);
  }

  const parsedHoraries = HorariesApiResponseSchema.safeParse(horariesJson);
  if (!parsedHoraries.success) {
    console.error("Error al parsear horary:", parsedHoraries.error);
  }

  const parsedSocialMedia =
    SocialMediaApiResponseSchema.safeParse(socialMediaJson);
  const socialMedia = parsedSocialMedia.success
    ? parsedSocialMedia.data
    : {
        id: 0,
        instagram: null,
        facebook: null,
        tiktok: null,
        whatsapp: null,
      };

  const parseCategories = CategoriesAPIResponseSchema.safeParse(categoriesJson);
  if (!parseCategories.success) {
    console.error("Error al parsear categories:", parseCategories.error);
  }

  const parsedPlan = SessionPlanSchema.safeParse(planJson);
  const plan: SessionPlan = parsedPlan.success
    ? parsedPlan.data
    : {
        code: parsedUser.data.subscriptionType,
        onlineOrders: parsedUser.data.subscriptionType === "PREMIUM",
        maxBranches: parsedUser.data.subscriptionType === "PREMIUM" ? null : 1,
      };

  return {
    isAuth: true,
    user: parsedUser.data,
    plan,
    business: parsedBusiness.data,
    modifiers: parsedModifiers.success ? parsedModifiers.data : [],
    horaries: parsedHoraries.success ? parsedHoraries.data : [],
    socialMedia,
    categories: parseCategories.success ? parseCategories.data : [],
  };
});

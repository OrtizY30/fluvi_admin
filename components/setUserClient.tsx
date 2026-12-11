"use client"; // ¡esto es clave!

import { useEffect } from "react";
import { useUserStore } from "@/store/useUserStore";
import { Business, Category, Horary, ModifierGroup, SocialMedia, User } from "@/src/schemas";
import { useModifiersStore } from "@/store/useModifiersStore";
import { useHorariesStore } from "@/store/useHorariesStore";
import { useSocialStore } from "@/store/useSocialStore";
import { useBusinessStore } from "@/store/useBusinessStore";
import { useCategoriesStore } from "@/store/useCategoriesStore";
import { usePlanStore } from "@/store/usePlanStore";
import type { SessionPlan } from "@/src/schemas";

type Props = {
  user: User;
  plan: SessionPlan;
  modifiers: ModifierGroup[]
  horaries: Horary[]
  socialMedia: SocialMedia
  business: Business
  categories: Category[]
};

export default function SetUserClient({ user, plan, modifiers, horaries, socialMedia, business, categories }: Props) {
  const setUser = useUserStore((state) => state.setUser);
  const setModifiersGroups = useModifiersStore((state) => state.setModifiersGroups)
  const setHoraries = useHorariesStore((state) => state.setHoraries)
  const setBusiness = useBusinessStore((state) => state.setBusiness)
const setSocialMedia = useSocialStore((state) => state.setSocialMedias)
const setCategories = useCategoriesStore((state) => state.setCategories)
const setPlan = usePlanStore((state) => state.setPlan)

  useEffect(() => {
    if (user) {
      setUser(user)
      setPlan(plan)
      setBusiness(business)
      setModifiersGroups(modifiers)
      setHoraries(horaries)
      setSocialMedia(socialMedia)
      setCategories(categories)
    };

  }, [user , setUser, plan, setPlan, setBusiness, business, setModifiersGroups, modifiers, setHoraries, horaries, setSocialMedia, socialMedia, setCategories, categories]);

  return null;
}
import { Business } from "@/src/schemas";
import { create } from "zustand";

export type BusinessWithTimezone = Business & {
  timezone?: string | null;
  isOpenNow?: boolean;
  nextOpening?: string | null;
};

interface BusinessStore {
  business: BusinessWithTimezone | null;
  setBusiness: (business: BusinessWithTimezone) => void;
  setIsOpen: (isOpen: boolean) => void;
  setTimezone: (timezone: string) => void;
}

export const useBusinessStore = create<BusinessStore>((set) => ({
  business: null,
  setBusiness: (business) => set({ business }),
  setIsOpen: (isOpen) =>
    set((state) =>
      state.business ? { business: { ...state.business, isOpen } } : state
    ),
  setTimezone: (timezone) =>
    set((state) =>
      state.business ? { business: { ...state.business, timezone } } : state
    ),
}));

import { create } from "zustand";
import type { SessionPlan } from "@/src/schemas";

/**
 * Plan efectivo de la cuenta. `onlineOrders` habilita los módulos de operación
 * (pedidos en la plataforma, inventario y finanzas). Lo llena SetUserClient.
 */
interface PlanStore {
  plan: SessionPlan | null;
  setPlan: (plan: SessionPlan) => void;
}

export const usePlanStore = create<PlanStore>((set) => ({
  plan: null,
  setPlan: (plan) => set({ plan }),
}));

/** true si el plan incluye pedidos en línea, inventario y finanzas (mientras carga: true). */
export const useCanOperate = () => usePlanStore((state) => state.plan?.onlineOrders ?? true);

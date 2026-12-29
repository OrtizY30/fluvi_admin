import type { ReactNode } from "react";
import PlanGate from "@/components/plan/PlanGate";

export default function Layout({ children }: { children: ReactNode }) {
  return <PlanGate module="Ofertas sugeridas">{children}</PlanGate>;
}

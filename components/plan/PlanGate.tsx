import type { ReactNode } from "react";
import { Lock } from "lucide-react";
import { verifySession } from "@/src/auth/dal";
import { PageContainer } from "@/components/ui/fluvi";
import UpgradeCard from "./UpgradeCard";

/**
 * Guard de los módulos de operación (pedidos en línea, inventario, finanzas). Con un plan que
 * recibe pedidos por WhatsApp no hay registros que mostrar: se explica y se ofrece Premium.
 * El backend también responde 403 en esas rutas; esto es solo la cara amable.
 */
export default async function PlanGate({ module, children }: { module: string; children: ReactNode }) {
  const { plan, business } = await verifySession();
  if (plan.onlineOrders) return <>{children}</>;

  return (
    <PageContainer>
      <div className="mx-auto flex w-full max-w-xl flex-col gap-5 py-6">
        <div className="flex flex-col items-center gap-3 text-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-surface-muted text-ink-secondary">
            <Lock className="size-5" strokeWidth={2} aria-hidden="true" />
          </span>
          <h1 className="text-[28px] font-extrabold leading-9 text-ink">{module} es parte del plan Premium</h1>
          <p className="text-sm text-ink-secondary">
            En tu plan los pedidos llegan directo a tu WhatsApp, así que no pasan por Fluvi y aquí no
            habría nada que mostrar. Con Premium los pedidos entran a la plataforma y se activan
            pedidos, inventario y finanzas.
          </p>
        </div>
        <UpgradeCard businessName={business?.name} title="Activa pedidos, inventario y finanzas" />
      </div>
    </PageContainer>
  );
}

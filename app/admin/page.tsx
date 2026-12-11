import { Suspense } from "react";
import { PageContainer } from "@/components/ui/fluvi";
import { verifySession } from "@/src/auth/dal";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import KpiSection from "@/components/dashboard/KpiSection";
import SalesByHourCard from "@/components/dashboard/SalesByHourCard";
import ActiveOrdersCard from "@/components/dashboard/ActiveOrdersCard";
import TopProductsCard from "@/components/dashboard/TopProductsCard";
import InventoryAlertsCard from "@/components/dashboard/InventoryAlertsCard";
import MenuCard from "@/components/dashboard/MenuCard";
import { CardSkeleton, KpiSkeleton } from "@/components/dashboard/Skeletons";
import { buildMenuUrl } from "@/components/dashboard/format";
import BasicHome from "@/components/dashboard/BasicHome";

function branchLabel(branches: unknown): string | null {
  if (!Array.isArray(branches) || branches.length === 0) return null;
  if (branches.length === 1) {
    const name = (branches[0] as { name?: unknown })?.name;
    return typeof name === "string" && name.trim() ? name.trim() : null;
  }
  return `${branches.length} sedes`;
}

export default async function AdminHomePage() {
  // verifySession está cacheado por request: reutiliza la sesión ya cargada en el layout.
  const { user, plan, business, categories } = await verifySession();
  const country = user.country;
  const menuUrl = buildMenuUrl(user.domain);
  const firstName = user.name?.trim().split(/\s+/)[0] || business?.name || "";

  return (
    <PageContainer>
      <DashboardHeader
        name={firstName}
        branchLabel={branchLabel(business?.branches)}
        menuUrl={menuUrl}
        initialIsOpen={Boolean(business?.isOpen ?? true)}
      />

      {/* Pedidos por WhatsApp: no hay ventas ni pedidos en Fluvi, el inicio se centra en el menú. */}
      {!plan.onlineOrders ? (
        <BasicHome
          categories={categories}
          menuUrl={menuUrl}
          businessName={business?.name}
          branches={Array.isArray(business?.branches) ? business.branches : []}
        />
      ) : (
        <>
      <Suspense fallback={<KpiSkeleton />}>
        <KpiSection country={country} categories={categories} />
      </Suspense>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <Suspense fallback={<CardSkeleton title="Ventas por hora" chart />}>
          <SalesByHourCard country={country} />
        </Suspense>
        <Suspense fallback={<CardSkeleton title="Pedidos en curso" rows={5} />}>
          <ActiveOrdersCard country={country} />
        </Suspense>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        <Suspense fallback={<CardSkeleton title="Más vendidos hoy" />}>
          <TopProductsCard />
        </Suspense>
        <Suspense fallback={<CardSkeleton title="Alertas de inventario" />}>
          <InventoryAlertsCard />
        </Suspense>
        <div className="md:col-span-2 xl:col-span-1">
          <MenuCard menuUrl={menuUrl} />
        </div>
      </div>
        </>
      )}
    </PageContainer>
  );
}

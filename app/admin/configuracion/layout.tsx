"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { PageContainer, PageHeader, Tabs } from "@/components/ui/fluvi";

const TABS = [
  { href: "/admin/configuracion/cuenta", label: "Cuenta", key: "cuenta" },
  { href: "/admin/configuracion/seguridad", label: "Seguridad", key: "seguridad" },
  { href: "/admin/configuracion/suscripcion", label: "Suscripción", key: "suscripcion" },
];

export default function ConfiguracionLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (pathname === "/admin/configuracion") {
      router.replace("/admin/configuracion/cuenta");
    }
  }, [pathname, router]);

  const active = TABS.find((t) => pathname.startsWith(t.href))?.key ?? "cuenta";

  return (
    <div className="flex h-full flex-1 flex-col overflow-y-auto bg-surface-page pb-16 md:pb-0">
      <PageContainer>
        <PageHeader
          breadcrumb={{ label: "Configuración" }}
          title="Cuenta y plan"
          subtitle="Datos de tu cuenta, seguridad y suscripción"
        />
        <Tabs
          items={TABS.map(({ key, label }) => ({ key, label }))}
          value={active}
          onChange={(key) => {
            const tab = TABS.find((t) => t.key === key);
            if (tab) router.push(tab.href);
          }}
        />
        <div>{children}</div>
      </PageContainer>
    </div>
  );
}

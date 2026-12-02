import type { ReactNode } from "react";
import { PageHeader } from "@/components/ui/fluvi";

export default function HeaderTheme({ actions }: { actions?: ReactNode }) {
  return (
    <PageHeader
      breadcrumb={{ label: "Menú", href: "/admin/productos" }}
      title="Apariencia del menú"
      subtitle="Elige los colores con los que tus clientes verán tu menú. Cada cambio se guarda solo."
      actions={actions}
    />
  );
}

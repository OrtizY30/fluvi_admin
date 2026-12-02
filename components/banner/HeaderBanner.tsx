import type { ReactNode } from "react";
import { PageHeader } from "@/components/ui/fluvi";

export default function HeaderBanner({ actions }: { actions?: ReactNode }) {
  return (
    <PageHeader
      breadcrumb={{ label: "Menú", href: "/admin/productos" }}
      title="Banner promocional"
      subtitle="Una imagen vertical que aparece al abrir tu menú."
      actions={actions}
    />
  );
}

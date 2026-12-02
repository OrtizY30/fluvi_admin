import Link from "next/link";
import { AlertTriangle, CircleCheck, PackageX } from "lucide-react";
import { Card, cn } from "@/components/ui/fluvi";
import { getInventoryAlerts } from "./data";
import { EmptyState, SectionError } from "./Skeletons";

const MAX_ITEMS = 5;

const UNIT_LABEL: Record<string, string> = {
  GRAMS: "g",
  KILOGRAMS: "kg",
  MILLILITERS: "ml",
  LITERS: "l",
  UNITS: "und.",
};

function qty(n: number, unit: string): string {
  const value = Number.isInteger(n) ? n : Number(n.toFixed(2));
  return `${value.toLocaleString("es-ES")} ${UNIT_LABEL[unit] ?? unit.toLowerCase()}`;
}

export default async function InventoryAlertsCard() {
  const alerts = await getInventoryAlerts();
  const visible = alerts?.slice(0, MAX_ITEMS) ?? [];

  return (
    <Card
      title="Alertas de inventario"
      description={alerts && alerts.length > 0 ? `${alerts.length} insumos requieren atención` : undefined}
      className="flex h-full flex-col"
    >
      {alerts === null ? (
        <SectionError message="No pudimos cargar el inventario." />
      ) : visible.length === 0 ? (
        <EmptyState
          icon={<CircleCheck className="size-5" aria-hidden="true" />}
          title="Todo en orden"
          text="Ningún insumo está agotado ni por debajo de su mínimo."
        />
      ) : (
        <ul className="flex flex-col gap-2">
          {visible.map((a) => {
            const out = a.level === "out";
            const Icon = out ? PackageX : AlertTriangle;
            return (
              <li
                key={a.id}
                className={cn(
                  "flex items-center gap-3 rounded-sm px-3 py-2.5",
                  out ? "bg-danger-soft" : "bg-warning-soft",
                )}
              >
                <Icon className={cn("size-4 shrink-0", out ? "text-danger" : "text-warning")} aria-hidden="true" />
                <span className="min-w-0 flex-1 truncate text-sm font-bold text-ink">{a.name}</span>
                <span className={cn("shrink-0 text-xs font-bold", out ? "text-danger" : "text-warning")}>
                  {out ? "Agotado" : `Quedan ${qty(a.stock, a.unit)}`}
                </span>
              </li>
            );
          })}
        </ul>
      )}
      <Link
        href="/admin/inventario"
        className="mt-auto inline-block pt-4 text-sm font-bold text-brand-primary hover:underline"
      >
        Ir a inventario →
      </Link>
    </Card>
  );
}

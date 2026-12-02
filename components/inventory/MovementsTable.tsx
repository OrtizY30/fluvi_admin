"use client";

import { CalendarClock } from "lucide-react";
import { Badge, cn } from "@/components/ui/fluvi";
import { formatQty, getMovementMeta, unitShort, type MovementLike } from "./inventory-utils";

const signColor: Record<string, string> = {
  success: "text-success",
  info: "text-info",
  danger: "text-danger",
  warning: "text-warning",
  neutral: "text-ink",
};

/** Tabla de movimientos de stock (modal de historial y página /admin/inventario/movimientos). */
export default function MovementsTable({
  movements,
  loading,
  ingredientName,
  unit,
  maxHeight,
  emptyText = "No hay movimientos registrados para este insumo.",
}: {
  movements: MovementLike[];
  loading?: boolean;
  /** Si se pasa, se muestra la columna "Insumo". */
  ingredientName?: string;
  unit?: string | null;
  maxHeight?: number;
  emptyText?: string;
}) {
  if (loading) {
    return (
      <div className="flex flex-col gap-2">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-11 animate-pulse rounded-sm bg-surface-muted" />
        ))}
        <p className="pt-1 text-center text-sm font-semibold text-ink-secondary">
          Cargando historial de stock...
        </p>
      </div>
    );
  }

  if (movements.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-line-strong px-6 py-12 text-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-surface-muted text-ink-secondary">
          <CalendarClock className="size-6" />
        </span>
        <p className="text-sm font-bold text-ink-secondary">{emptyText}</p>
      </div>
    );
  }

  const u = unitShort(unit);

  return (
    <div
      className="overflow-auto rounded-lg border border-line"
      style={maxHeight ? { maxHeight } : undefined}
    >
      <table className="w-full min-w-[560px] border-collapse text-sm">
        <thead className="sticky top-0 z-10 bg-surface-muted">
          <tr className="text-left text-[11px] font-bold uppercase tracking-wider text-ink-secondary">
            <th className="px-4 py-3">Fecha y hora</th>
            {ingredientName && <th className="px-4 py-3">Insumo</th>}
            <th className="px-4 py-3">Tipo</th>
            <th className="px-4 py-3 text-right">Cantidad</th>
            <th className="px-4 py-3">Motivo o plato</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line bg-surface-card">
          {movements.map((m, idx) => {
            const meta = getMovementMeta(m.type);
            const date = new Date(m.createdAt).toLocaleString("es-CO", {
              day: "numeric",
              month: "short",
              hour: "2-digit",
              minute: "2-digit",
            });
            return (
              <tr key={m.id ?? idx} className="hover:bg-surface-page">
                <td className="whitespace-nowrap px-4 py-3 text-xs text-ink-secondary">{date}</td>
                {ingredientName && (
                  <td className="px-4 py-3 font-semibold text-ink">{ingredientName}</td>
                )}
                <td className="px-4 py-3">
                  <Badge tone={meta.tone}>{meta.label}</Badge>
                </td>
                <td
                  className={cn(
                    "whitespace-nowrap px-4 py-3 text-right font-extrabold",
                    signColor[meta.tone] ?? "text-ink",
                  )}
                >
                  {meta.sign}
                  {formatQty(Math.abs(m.quantity))}
                  {u ? ` ${u}` : ""}
                </td>
                <td className="px-4 py-3 text-xs text-ink-secondary">{m.reason || "-"}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

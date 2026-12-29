"use client";

import { Users } from "lucide-react";
import { cn } from "@/components/ui/fluvi";
import { money, tableGuests, tableTotal, type DiningTable } from "./types";

/** Igual que GRID_COLS en fluvi_backend/src/controllers/TableController.ts. */
export const GRID_COLS = 5;

/** Plano de una zona. Editando, tocar una mesa la elige y tocar una casilla la mueve ahí. */
export default function FloorPlan({
  tables,
  now,
  editing,
  selectedId,
  onSelect,
  onMove,
}: {
  tables: DiningTable[];
  now: number | null;
  editing: boolean;
  selectedId: number | null;
  onSelect: (table: DiningTable) => void;
  onMove: (posX: number, posY: number) => void;
}) {
  const lastRow = tables.reduce((max, t) => Math.max(max, t.posY), 0);
  const rows = lastRow + 1 + (editing ? 1 : 0);
  const byCell = new Map(tables.map((t) => [`${t.posX},${t.posY}`, t]));

  return (
    <div
      className="grid gap-2 md:max-w-3xl md:gap-3"
      style={{ gridTemplateColumns: `repeat(${GRID_COLS}, minmax(0, 1fr))` }}
    >
      {Array.from({ length: rows * GRID_COLS }, (_, i) => {
        const x = i % GRID_COLS;
        const y = Math.floor(i / GRID_COLS);
        const table = byCell.get(`${x},${y}`);
        if (!table) {
          if (!editing) return <span key={i} aria-hidden="true" />;
          return (
            <button
              key={i}
              type="button"
              disabled={selectedId === null}
              onClick={() => onMove(x, y)}
              aria-label={`Mover a la fila ${y + 1}, columna ${x + 1}`}
              className={cn(
                "aspect-square rounded-md border border-dashed",
                selectedId === null ? "border-line" : "cursor-pointer border-brand-primary/50 bg-brand-soft/40",
              )}
            />
          );
        }
        const busy = table.orders.length > 0;
        const minutes =
          busy && now !== null
            ? Math.max(0, Math.floor((now - new Date(table.orders[0].createdAt).getTime()) / 60_000))
            : null;
        return (
          <button
            key={i}
            type="button"
            onClick={() => onSelect(table)}
            aria-pressed={editing ? selectedId === table.id : undefined}
            aria-label={`${table.name}, ${table.seats} puestos, ${busy ? `ocupada, ${money(tableTotal(table))}` : "libre"}`}
            className={cn(
              "flex aspect-square min-w-0 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-md border p-1 text-center transition-colors focus-visible:shadow-focus focus-visible:outline-none",
              busy ? "border-brand-primary bg-brand-soft" : "border-line-strong bg-surface-card active:bg-surface-muted",
              editing && selectedId === table.id && "ring-2 ring-ink ring-offset-1",
            )}
          >
            <span className="line-clamp-2 w-full break-words text-[13px] font-extrabold leading-4 text-ink md:text-base md:leading-5">
              {table.name}
            </span>
            <span className="flex items-center gap-1 text-[11px] font-semibold text-ink-secondary md:text-xs">
              <Users className="size-3" aria-hidden="true" />
              {busy && tableGuests(table) > 0 ? `${tableGuests(table)}/${table.seats}` : table.seats}
            </span>
            {busy && (
              <span className="w-full truncate text-[11px] font-bold text-brand-primary md:text-xs">
                {minutes !== null && minutes < 600 ? `${minutes} min` : "Ocupada"}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

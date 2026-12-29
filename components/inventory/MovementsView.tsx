"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, Package } from "lucide-react";
import { Ingredient } from "@/src/schemas";
import { getMovements } from "@/actions/inventory/ingredients-actions";
import { PageHeader, SelectField, StatCard } from "@/components/ui/fluvi";
import MovementsTable from "./MovementsTable";
import { formatQty, unitShort, type MovementLike } from "./inventory-utils";

/**
 * Página de movimientos de inventario.
 * TODO(diseño): requiere backend — no existe un endpoint de movimientos de TODOS los insumos
 * (solo GET /ingredients/:id/movements), así que se muestra por insumo con un selector.
 */
export default function MovementsView({
  ingredients,
  initialIngredientId,
}: {
  ingredients: Ingredient[];
  initialIngredientId?: number | null;
}) {
  const router = useRouter();
  const sorted = [...ingredients].sort((a, b) => a.name.localeCompare(b.name, "es"));
  const fallbackId = sorted[0]?.id ?? null;
  const [selectedId, setSelectedId] = useState<number | null>(
    initialIngredientId && ingredients.some((i) => i.id === initialIngredientId)
      ? initialIngredientId
      : fallbackId,
  );
  const [movements, setMovements] = useState<MovementLike[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selected = ingredients.find((i) => i.id === selectedId) ?? null;

  useEffect(() => {
    if (!selectedId) return;
    let cancelled = false;
    setLoading(true);
    setError(null);
    getMovements(selectedId)
      .then((res) => {
        if (!cancelled) setMovements(res);
      })
      .catch(() => {
        if (!cancelled) setError("No pudimos cargar los movimientos de este insumo.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedId]);

  const handleSelect = (value: string) => {
    const id = Number(value);
    setSelectedId(Number.isFinite(id) ? id : null);
    router.replace(`/admin/inventario/movimientos?insumo=${value}`, { scroll: false });
  };

  // Totales reales del insumo seleccionado (misma unidad)
  const sumBy = (types: string[]) =>
    movements
      .filter((m) => types.includes(m.type))
      .reduce((acc, m) => acc + Math.abs(m.quantity), 0);
  const entries = sumBy(["INVENTORY_IN", "ADJUSTMENT"]);
  const consumption = sumBy(["SALE"]);
  const waste = sumBy(["WASTE"]);
  const u = unitShort(selected?.unit);

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Movimientos"
        breadcrumb={{ label: "Inventario", href: "/admin/inventario" }}
        subtitle="Entradas, ventas y mermas de cada insumo"
      />

      {ingredients.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-lg border border-line bg-surface-card px-4 md:px-6 py-7 md:py-16 text-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-surface-muted text-ink-secondary">
            <Package className="size-6" />
          </span>
          <p className="font-bold text-ink">Aún no tienes insumos registrados</p>
          <p className="text-sm text-ink-secondary">
            Crea tus insumos en Control de insumos para ver aquí sus movimientos.
          </p>
        </div>
      ) : (
        <>
          <SelectField
            label="Insumo"
            value={selectedId ?? ""}
            onChange={(e) => handleSelect(e.target.value)}
            className="md:max-w-sm"
          >
            {sorted.map((i) => (
              <option key={i.id} value={i.id}>
                {i.name}
              </option>
            ))}
          </SelectField>

          {!loading && !error && movements.length > 0 && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <StatCard label="Entradas" value={`+${formatQty(entries)} ${u}`} footer="Compras y devoluciones" />
              <StatCard label="Consumo por ventas" value={`-${formatQty(consumption)} ${u}`} />
              <StatCard
                label="Mermas"
                value={`-${formatQty(waste)} ${u}`}
                tone={waste > 0 ? "danger" : "default"}
              />
            </div>
          )}

          {error ? (
            <div className="flex items-center gap-2 rounded-md bg-danger-soft px-4 py-3 text-sm font-semibold text-danger">
              <AlertTriangle className="size-4 shrink-0" />
              {error}
            </div>
          ) : (
            <MovementsTable
              movements={movements}
              loading={loading}
              ingredientName={selected?.name}
              unit={selected?.unit}
            />
          )}
        </>
      )}
    </div>
  );
}

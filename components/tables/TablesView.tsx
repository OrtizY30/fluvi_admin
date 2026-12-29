"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Armchair, Check, Pencil, Plus } from "lucide-react";
import { Button, FilterChips, PageHeader, SelectField } from "@/components/ui/fluvi";
import {
  closeTable,
  createTableOrder,
  createTables,
  deleteTable,
  getTables,
  updateTable,
} from "@/actions/tables/table-actions";
import { toast } from "@/src/lib/toast";
import { getPushEndpoint } from "@/src/lib/push";
import { ownTableOrders } from "@/src/lib/table-orders";
import type { Branch, Category, MethodsApiResponseType } from "@/src/schemas";
import FloorPlan from "./FloorPlan";
import OrderTaker, { emptyDraft, type OrderDraft } from "./OrderTaker";
import TableAccount from "./TableAccount";
import { AddTablesDialog, EditTableDialog } from "./TableDialogs";
import { tableGuests, type DiningTable } from "./types";

export default function TablesView({
  initialTables,
  initialError,
  branches,
  categories,
  paymentMethods,
}: {
  initialTables: DiningTable[];
  initialError: string | null;
  branches: Branch[];
  categories: Category[];
  paymentMethods: MethodsApiResponseType;
}) {
  const [tables, setTables] = useState(initialTables);
  const [error, setError] = useState(initialError);
  const [branchId, setBranchId] = useState(initialTables[0]?.branchId ?? branches[0]?.id ?? 0);
  const [zone, setZone] = useState("");
  const [editing, setEditing] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [dialog, setDialog] = useState<"add" | "edit" | null>(null);
  const [taking, setTaking] = useState(false);
  // El pedido a medias se conserva por mesa si se cierra el panel.
  const [drafts, setDrafts] = useState<Record<number, OrderDraft>>({});
  const [busy, setBusy] = useState(false);
  const [now, setNow] = useState<number | null>(null);

  const refresh = useCallback(async () => {
    const res = await getTables().catch(() => null);
    if (res?.ok) {
      setTables(res.data);
      setError(null);
    }
  }, []);

  useEffect(() => {
    setNow(Date.now());
    const clock = setInterval(() => setNow(Date.now()), 30_000);
    const sync = () => void refresh();
    const onVisible = () => {
      if (document.visibilityState === "visible") sync();
    };
    const events = ["tablesUpdated", "orderUpdated", "socketReconnected"];
    events.forEach((e) => window.addEventListener(e, sync));
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearInterval(clock);
      events.forEach((e) => window.removeEventListener(e, sync));
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [refresh]);

  const inBranch = useMemo(() => tables.filter((t) => t.branchId === branchId), [tables, branchId]);
  const zones = useMemo(() => [...new Set(inBranch.map((t) => t.zone))], [inBranch]);
  const currentZone = zones.includes(zone) ? zone : (zones[0] ?? "Local");
  const inZone = inBranch.filter((t) => t.zone === currentZone);
  const selected = tables.find((t) => t.id === selectedId) ?? null;

  const free = inBranch.filter((t) => t.orders.length === 0);
  const freeSeats = inBranch.reduce(
    (sum, t) => sum + (t.orders.length === 0 ? t.seats : Math.max(0, t.seats - (tableGuests(t) || t.seats))),
    0
  );

  /** Ejecuta un cambio, muestra el resultado y vuelve a cargar las mesas. */
  const run = async (action: () => Promise<{ ok: true; data: { message: string } } | { ok: false; error: string }>, quiet = false) => {
    setBusy(true);
    try {
      const res = await action();
      if (!res.ok) toast.error(res.error);
      else if (!quiet) toast.success(res.data.message);
      await refresh();
      return res.ok;
    } catch {
      toast.error("No se pudo conectar. Inténtalo de nuevo.");
      return false;
    } finally {
      setBusy(false);
    }
  };

  const closePanel = () => {
    setSelectedId(null);
    setTaking(false);
  };

  const selectTable = (table: DiningTable) => {
    if (editing) {
      if (selectedId === null || selectedId === table.id) setSelectedId(selectedId === table.id ? null : table.id);
      else void move(table.posX, table.posY);
      return;
    }
    setSelectedId(table.id);
    setTaking(table.orders.length === 0);
  };

  const move = async (posX: number, posY: number) => {
    if (selectedId === null || busy) return;
    const id = selectedId;
    setSelectedId(null);
    await run(() => updateTable(id, { posX, posY }), true);
  };

  const draftFor = (table: DiningTable) => drafts[table.id] ?? emptyDraft(table.orders.length === 0 ? Math.min(2, table.seats) : 0);

  const submitOrder = async (table: DiningTable) => {
    const draft = draftFor(table);
    setBusy(true);
    try {
      const res = await createTableOrder(table.id, {
        items: draft.lines.map(({ productId, variantId, modifiers, quantity, notes }) => ({ productId, variantId, modifiers, quantity, notes })),
        notes: draft.notes.trim() || undefined,
        guests: draft.guests,
        requestKey: draft.requestKey,
        pushEndpoint: await getPushEndpoint(),
      });
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      ownTableOrders.add(res.data.id);
      window.dispatchEvent(new CustomEvent("orderSilenced", { detail: { id: res.data.id } }));
      setDrafts((prev) => {
        const next = { ...prev };
        delete next[table.id];
        return next;
      });
      closePanel();
      toast.success(`Pedido #${res.data.ticketNumber} de ${table.name} tomado`);
      await refresh();
    } catch {
      toast.error("No se pudo conectar. Tu pedido sigue aquí: inténtalo de nuevo.");
    } finally {
      setBusy(false);
    }
  };

  const toggleEditing = () => {
    setEditing((v) => !v);
    setSelectedId(null);
  };

  return (
    <>
      <PageHeader
        title="Mesas"
        breadcrumb={{ label: "Pedidos" }}
        subtitle={
          inBranch.length > 0
            ? `${free.length} ${free.length === 1 ? "libre" : "libres"} · ${inBranch.length - free.length} ocupadas · ${freeSeats} puestos disponibles`
            : undefined
        }
        actions={
          inBranch.length > 0 ? (
            <>
              <Button
                variant={editing ? "primary" : "secondary"}
                size="sm"
                icon={editing ? <Check className="size-4" /> : <Pencil className="size-4" />}
                onClick={toggleEditing}
              >
                {editing ? "Listo" : "Organizar mesas"}
              </Button>
              {editing && (
                <Button variant="secondary" size="sm" icon={<Plus className="size-4" />} onClick={() => setDialog("add")}>
                  Agregar mesas
                </Button>
              )}
            </>
          ) : undefined
        }
      />

      {error && (
        <div className="flex items-center justify-between gap-3 rounded-md bg-danger-soft px-4 py-3 text-sm font-semibold text-danger">
          {error}
          <Button variant="secondary" size="sm" onClick={() => void refresh()}>
            Reintentar
          </Button>
        </div>
      )}

      {branches.length > 1 && (
        <SelectField
          aria-label="Tienda"
          className="md:max-w-xs"
          value={branchId}
          onChange={(e) => {
            setBranchId(Number(e.target.value));
            setSelectedId(null);
          }}
        >
          {branches.map((b) => (
            <option key={b.id} value={b.id}>
              {b.name}
            </option>
          ))}
        </SelectField>
      )}

      {inBranch.length === 0 && !error ? (
        <div className="flex flex-col items-center gap-3 px-4 py-12 text-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-surface-muted text-ink-secondary">
            <Armchair className="size-6" aria-hidden="true" />
          </span>
          <div className="space-y-1">
            <p className="font-bold text-ink">{branches.length ? "Agrega tus mesas" : "Primero crea una tienda"}</p>
            <p className="text-sm text-ink-secondary">
              {branches.length
                ? "Toca una mesa para tomarle el pedido. Llega directo a la lista de pedidos."
                : "Las mesas pertenecen a una tienda. Créala en Tiendas."}
            </p>
          </div>
          {branches.length > 0 && (
            <Button icon={<Plus className="size-4" />} onClick={() => setDialog("add")}>
              Agregar mesas
            </Button>
          )}
        </div>
      ) : (
        <>
          {zones.length > 1 && (
            <FilterChips
              value={currentZone}
              onChange={(z) => {
                setZone(z);
                setSelectedId(null);
              }}
              items={zones.map((z) => ({ key: z, label: z, count: inBranch.filter((t) => t.zone === z).length }))}
            />
          )}

          {editing && (
            <div className="flex min-h-11 items-center justify-between gap-3 text-sm text-ink-secondary">
              {selected ? (
                <>
                  <span>
                    Toca dónde va <b className="text-ink">{selected.name}</b>
                  </span>
                  <Button variant="secondary" size="sm" onClick={() => setDialog("edit")}>
                    Editar o eliminar
                  </Button>
                </>
              ) : (
                <span>Toca una mesa para moverla o editarla.</span>
              )}
            </div>
          )}

          <FloorPlan
            tables={inZone}
            now={now}
            editing={editing}
            selectedId={selectedId}
            onSelect={selectTable}
            onMove={(x, y) => void move(x, y)}
          />
        </>
      )}

      {!editing && selected && taking && (
        <OrderTaker
          key={selected.id}
          table={selected}
          categories={categories}
          draft={draftFor(selected)}
          sending={busy}
          firstOrder={selected.orders.length === 0}
          onChange={(draft) => setDrafts((prev) => ({ ...prev, [selected.id]: draft }))}
          onClose={closePanel}
          onSubmit={() => void submitOrder(selected)}
        />
      )}

      {!editing && selected && !taking && selected.orders.length > 0 && (
        <TableAccount
          table={selected}
          paymentMethods={paymentMethods}
          busy={busy}
          onClose={closePanel}
          onAdd={() => setTaking(true)}
          onCharge={async (methodId) => {
            if (await run(() => closeTable(selected.id, methodId))) closePanel();
          }}
        />
      )}

      {dialog === "add" && (
        <AddTablesDialog
          zone={currentZone}
          zones={zones}
          busy={busy}
          onClose={() => setDialog(null)}
          onSubmit={async (input) => {
            if (await run(() => createTables({ ...input, branchId }))) {
              setZone(input.zone);
              setDialog(null);
            }
          }}
        />
      )}

      {dialog === "edit" && selected && (
        <EditTableDialog
          table={selected}
          zones={zones}
          busy={busy}
          onClose={() => setDialog(null)}
          onSubmit={async (input) => {
            if (await run(() => updateTable(selected.id, input))) {
              setZone(input.zone);
              setDialog(null);
              setSelectedId(null);
            }
          }}
          onDelete={async () => {
            if (await run(() => deleteTable(selected.id))) {
              setDialog(null);
              setSelectedId(null);
            }
          }}
        />
      )}
    </>
  );
}

"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Receipt } from "lucide-react";
import { Badge, Card } from "@/components/ui/fluvi";
import { getOrders } from "@/actions/orders/order-actions";
import type { Order } from "@/src/schemas";
import { formatMoney, formatTicket } from "./format";
import { EmptyState, SectionError } from "./Skeletons";

const MAX_ITEMS = 5;
const ACTIVE = new Set<Order["status"]>(["PENDING", "CONFIRMED"]);

const STATUS: Record<"PENDING" | "CONFIRMED", { label: string; tone: "warning" | "success" }> = {
  PENDING: { label: "Pendiente", tone: "warning" },
  CONFIRMED: { label: "Confirmado", tone: "success" },
};

function pickActive(orders: Order[]): Order[] {
  return orders
    .filter((o) => ACTIVE.has(o.status))
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

function relativeTime(iso: string, now: number): string {
  const diffMin = Math.max(0, Math.floor((now - new Date(iso).getTime()) / 60_000));
  if (diffMin < 1) return "ahora";
  if (diffMin < 60) return `hace ${diffMin} min`;
  const h = Math.floor(diffMin / 60);
  return h < 24 ? `hace ${h} h` : `hace ${Math.floor(h / 24)} d`;
}

/**
 * Pedidos activos. Se mantiene al día con los eventos DOM que emite `SocketNotifier`
 * (`newOrderReceived`, `orderUpdated`, `socketReconnected`) sin abrir otro socket.
 */
export default function LiveOrdersList({ initialOrders, country }: { initialOrders: Order[] | null; country: string }) {
  const [orders, setOrders] = useState<Order[] | null>(initialOrders ? pickActive(initialOrders) : null);
  const [now, setNow] = useState<number | null>(null);
  const refetchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const refetch = useCallback(() => {
    if (refetchTimer.current) clearTimeout(refetchTimer.current);
    refetchTimer.current = setTimeout(async () => {
      try {
        const res = await getOrders({ view: "active" });
        if (!("error" in res)) setOrders(pickActive(res.orders));
      } catch {
        // Conserva la lista actual si falla la recarga.
      }
    }, 400);
  }, []);

  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const onUpdated = (e: Event) => {
      const detail = (e as CustomEvent<{ id?: number; status?: Order["status"] }>).detail;
      if (typeof detail?.id !== "number" || !detail.status) return refetch();
      setOrders((prev) => {
        if (!prev) return prev;
        if (!prev.some((o) => o.id === detail.id)) return prev;
        return pickActive(prev.map((o) => (o.id === detail.id ? { ...o, status: detail.status! } : o)));
      });
    };
    window.addEventListener("newOrderReceived", refetch);
    window.addEventListener("socketReconnected", refetch);
    window.addEventListener("orderUpdated", onUpdated);
    return () => {
      window.removeEventListener("newOrderReceived", refetch);
      window.removeEventListener("socketReconnected", refetch);
      window.removeEventListener("orderUpdated", onUpdated);
      if (refetchTimer.current) clearTimeout(refetchTimer.current);
    };
  }, [refetch]);

  const visible = orders?.slice(0, MAX_ITEMS) ?? [];

  return (
    <Card
      title="Pedidos en curso"
      description={orders && orders.length > 0 ? `${orders.length} activos` : undefined}
      className="h-full"
      actions={
        <Link href="/admin/lista-pedidos" className="text-sm font-bold text-brand-primary hover:underline">
          Ver todos
        </Link>
      }
    >
      {orders === null ? (
        <SectionError message="No pudimos cargar los pedidos." />
      ) : visible.length === 0 ? (
        <EmptyState
          icon={<Receipt className="size-5" aria-hidden="true" />}
          title="No tienes pedidos en curso"
          text="Los pedidos nuevos aparecerán aquí al instante."
        />
      ) : (
        <ul className="-mx-2 flex flex-col">
          {visible.map((o) => {
            const status = STATUS[o.status as "PENDING" | "CONFIRMED"];
            const where = o.address?.trim() || (o.branch?.name ? `Sede ${o.branch.name}` : "Sin dirección");
            return (
              <li key={o.id}>
                <Link
                  href="/admin/lista-pedidos"
                  className="flex items-center gap-3 rounded-sm px-2 py-2.5 transition-colors hover:bg-surface-muted"
                >
                  <span className="flex h-10 min-w-10 shrink-0 items-center justify-center rounded-sm bg-surface-muted px-1.5 text-xs font-extrabold text-ink">
                    {formatTicket(o.ticketNumber, o.id)}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-bold text-ink">{o.customerName || "Cliente"}</span>
                    <span className="block truncate text-xs text-ink-secondary">
                      {where}
                      {now !== null && ` · ${relativeTime(o.createdAt, now)}`}
                    </span>
                  </span>
                  <span className="flex shrink-0 flex-col items-end gap-1">
                    <span className="text-sm font-extrabold text-ink tabular-nums">{formatMoney(o.total, country)}</span>
                    {status && <Badge tone={status.tone}>{status.label}</Badge>}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import { BellRing, Clock, ShoppingBag, X } from "lucide-react";
import { cn } from "@/components/ui/fluvi";
import { awaitsPayment } from "@/components/orders/order-payment";
import type { Order } from "@/src/schemas";

export type OrderAlert = { kind: "new" | "late"; order: Order };

const VISIBLE_MS = { new: 6_000, late: 12_000 };
const SWIPE_PX = 56;

/**
 * Aviso de pedidos: tira compacta arriba que se recoge sola (o deslizándola) en un botón redondo.
 * El sonido sigue hasta que se abra, se atienda o se silencie con la X.
 */
export default function OrderAlertBar({
  alerts,
  money,
  busy,
  onView,
  onSilence,
  onPreparing,
  onSnooze,
}: {
  alerts: OrderAlert[];
  money: (value: number) => string;
  busy: boolean;
  onView: (order: Order | null) => void;
  onSilence: () => void;
  onPreparing: (order: Order) => void;
  onSnooze: (order: Order) => void;
}) {
  const [expanded, setExpanded] = useState(true);
  const [drag, setDrag] = useState<{ x: number; y: number } | null>(null);
  const start = useRef<{ x: number; y: number } | null>(null);

  // Lo último que pasó manda; dentro de los atrasados, primero el más antiguo.
  const kind = alerts[alerts.length - 1]?.kind ?? "new";
  const group = alerts.filter((a) => a.kind === kind);
  const first = kind === "late" ? group[0]?.order : group[group.length - 1]?.order;
  const signature = alerts.map((a) => `${a.kind}${a.order.id}`).join();

  useEffect(() => {
    if (!signature) return;
    setExpanded(true);
    const timer = setTimeout(() => setExpanded(false), VISIBLE_MS[kind]);
    return () => clearTimeout(timer);
  }, [signature, kind]);

  if (!first) return null;

  if (!expanded) {
    return (
      <button
        type="button"
        onClick={() => setExpanded(true)}
        aria-label={`Ver avisos de pedidos: ${alerts.length}`}
        className={cn(
          // Debajo de los paneles (1200): recogido no debe tapar precios ni botones
          "fixed right-3 top-[60px] z-[1100] flex h-11 cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-sm font-extrabold text-white shadow-overlay md:right-6 md:top-4",
          kind === "late" ? "bg-warning" : "bg-ink",
        )}
      >
        <BellRing className="size-4 animate-pulse" aria-hidden="true" />
        {alerts.length}
      </button>
    );
  }

  const late = kind === "late";
  const Icon = late ? Clock : ShoppingBag;
  const minutes = Math.floor((Date.now() - new Date(first.createdAt).getTime()) / 60_000);
  const customer = first.customerName || "Cliente";
  const title = late
    ? `#${first.ticketNumber} lleva ${minutes} min esperando`
    : group.length > 1
      ? `${group.length} pedidos nuevos`
      : `Pedido nuevo #${first.ticketNumber}`;
  const detail = late
    ? `${customer}${group.length > 1 ? ` · y ${group.length - 1} más en espera` : ""}`
    : group.length > 1
      ? `El último, de ${customer}`
      : `${customer} · ${money(first.total)}${awaitsPayment(first) ? ` · ${first.paymentMethod}, falta comprobante` : ""}`;

  const endDrag = () => {
    if (drag && (Math.abs(drag.x) > SWIPE_PX || drag.y < -SWIPE_PX / 2)) setExpanded(false);
    start.current = null;
    setDrag(null);
  };

  return (
    <div
      role="alert"
      onPointerDown={(e) => {
        if ((e.target as HTMLElement).closest("button")) return;
        start.current = { x: e.clientX, y: e.clientY };
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        if (start.current) setDrag({ x: e.clientX - start.current.x, y: Math.min(0, e.clientY - start.current.y) });
      }}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      style={{
        transform: drag ? `translate(${drag.x}px, ${drag.y}px)` : undefined,
        opacity: drag ? Math.max(0.3, 1 - Math.abs(drag.x) / 240) : undefined,
      }}
      className={cn(
        "fixed inset-x-2 top-[60px] z-[1250] touch-none select-none rounded-md bg-ink text-white shadow-overlay md:inset-x-auto md:right-6 md:top-4 md:w-[400px]",
        !drag && "transition-transform duration-200 motion-reduce:transition-none",
      )}
    >
      <div className="flex h-14 items-center gap-2.5 pl-3">
        <Icon className={cn("size-5 shrink-0", late ? "text-brand-accent" : "text-white")} aria-hidden="true" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-extrabold leading-5">{title}</p>
          <p className="truncate text-xs text-white/75">{detail}</p>
        </div>
        <button
          type="button"
          onClick={() => onView(group.length > 1 ? null : first)}
          className="h-11 shrink-0 cursor-pointer rounded-sm px-2 text-sm font-extrabold underline underline-offset-2"
        >
          Ver
        </button>
        <button
          type="button"
          onClick={onSilence}
          aria-label="Silenciar y cerrar"
          className="flex h-14 w-12 shrink-0 cursor-pointer items-center justify-center rounded-md active:bg-white/10"
        >
          <X className="size-5" aria-hidden="true" />
        </button>
      </div>
      {late && (
        <div className="flex gap-2 px-2 pb-2">
          {first.status !== "PREPARING" && (
            <button
              type="button"
              disabled={busy}
              onClick={() => onPreparing(first)}
              className="h-10 flex-[1.4] cursor-pointer rounded-sm bg-white text-[13px] font-extrabold text-ink disabled:opacity-60"
            >
              Ya lo estoy preparando
            </button>
          )}
          <button
            type="button"
            disabled={busy}
            onClick={() => onSnooze(first)}
            className="h-10 flex-1 cursor-pointer rounded-sm bg-white/15 text-[13px] font-extrabold disabled:opacity-60"
          >
            Posponer 5 min
          </button>
        </div>
      )}
    </div>
  );
}

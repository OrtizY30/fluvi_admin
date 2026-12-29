"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Popover } from "@mui/material";
import { Bell, Tag } from "lucide-react";
import { cn } from "@/components/ui/fluvi";
import { getOffersSummary, markOffersSeen } from "@/actions/offers/offer-actions";
import { money } from "@/components/tables/types";
import type { OffersSummary } from "@/components/offers/types";

/** Campana del admin: productos sin venderse con una oferta sugerida. */
export default function NotificationBell({ className }: { className?: string }) {
  const [data, setData] = useState<OffersSummary>({ pending: [], unseen: 0 });
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);

  const load = useCallback(async () => {
    const res = await getOffersSummary().catch(() => null);
    if (res?.ok) setData(res.data);
  }, []);

  useEffect(() => {
    void load();
    const refresh = () => void load();
    const onVisible = () => {
      if (document.visibilityState === "visible") refresh();
    };
    const timer = setInterval(onVisible, 30 * 60_000);
    window.addEventListener("offersChanged", refresh);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearInterval(timer);
      window.removeEventListener("offersChanged", refresh);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [load]);

  const open = (target: HTMLElement) => {
    setAnchor(target);
    if (data.unseen > 0) {
      setData((prev) => ({ ...prev, unseen: 0 }));
      void markOffersSeen();
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={(e) => open(e.currentTarget)}
        aria-haspopup="dialog"
        aria-label={data.unseen > 0 ? `Notificaciones, ${data.unseen} sin leer` : "Notificaciones"}
        className={cn(
          "relative flex cursor-pointer items-center justify-center rounded-md text-ink-secondary hover:bg-surface-muted active:bg-surface-muted focus-visible:shadow-focus focus-visible:outline-none",
          className,
        )}
      >
        <Bell className="size-5" aria-hidden="true" />
        {data.unseen > 0 && (
          <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand-primary px-1 text-[10px] font-extrabold leading-none text-white">
            {data.unseen}
          </span>
        )}
      </button>
      <Popover
        open={anchor !== null}
        anchorEl={anchor}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
        slotProps={{ paper: { sx: { width: "min(340px, 94vw)", borderRadius: "16px", boxShadow: "var(--shadow-overlay)" } } }}
      >
        <div className="p-3">
          <h2 className="px-1 text-base font-extrabold text-ink">Notificaciones</h2>
          {data.pending.length === 0 ? (
            <p className="px-1 py-6 text-center text-sm text-ink-secondary">No tienes notificaciones</p>
          ) : (
            <>
              <ul className="mt-1 divide-y divide-line">
                {data.pending.map((o) => (
                  <li key={o.id}>
                    <Link href="/admin/ofertas" onClick={() => setAnchor(null)} className="flex items-start gap-2.5 px-1 py-2.5">
                      <Tag className="mt-0.5 size-4 shrink-0 text-brand-primary" aria-hidden="true" />
                      <span className="min-w-0 text-sm text-ink">
                        <b>{o.product.name}</b> lleva {o.daysIdle} días sin venderse. Ponlo en oferta a{" "}
                        <b>{money(o.suggestedPrice)}</b>.
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
              <Link
                href="/admin/ofertas"
                onClick={() => setAnchor(null)}
                className="mt-1 flex h-11 items-center justify-center rounded-md bg-surface-muted text-sm font-bold text-ink"
              >
                Revisar ofertas
              </Link>
            </>
          )}
        </div>
      </Popover>
    </>
  );
}

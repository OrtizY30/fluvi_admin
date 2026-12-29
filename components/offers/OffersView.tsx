"use client";

import { useState } from "react";
import Link from "next/link";
import { RefreshCw, Tag } from "lucide-react";
import { Button, PageHeader, Switch, TextField } from "@/components/ui/fluvi";
import DialogShell from "@/components/inventory/DialogShell";
import { money } from "@/components/tables/types";
import { toast } from "@/src/lib/toast";
import {
  applyOffer,
  dismissOffer,
  endOffer,
  getOffers,
  reviewOffersNow,
  setOffersEmail,
} from "@/actions/offers/offer-actions";
import type { Offer, OffersData } from "./types";

const percent = (price: number, offer: number) => Math.round(((price - offer) / price) * 100);

export default function OffersView({ initial, initialError }: { initial: OffersData | null; initialError: string | null }) {
  const [data, setData] = useState(initial);
  const [busy, setBusy] = useState<string | null>(null);
  const [editing, setEditing] = useState<Offer | null>(null);
  const [price, setPrice] = useState("");
  const [withoutRecipe, setWithoutRecipe] = useState(0);

  const run = async (key: string, action: () => Promise<{ ok: true; data: { message?: string } } | { ok: false; error: string }>) => {
    setBusy(key);
    try {
      const res = await action();
      if (!res.ok) toast.error(res.error);
      else if (res.data.message) toast.success(res.data.message);
      const fresh = await getOffers();
      if (fresh.ok) setData(fresh.data);
      window.dispatchEvent(new CustomEvent("offersChanged"));
      return res.ok;
    } catch {
      toast.error("No se pudo conectar. Inténtalo de nuevo.");
      return false;
    } finally {
      setBusy(null);
    }
  };

  const review = () =>
    run("review", async () => {
      const res = await reviewOffersNow();
      if (!res.ok) return res;
      setWithoutRecipe(res.data.withoutRecipe);
      const n = res.data.pending;
      return { ok: true, data: { message: n === 0 ? "No hay ofertas para sugerir" : n === 1 ? "1 oferta sugerida" : `${n} ofertas sugeridas` } };
    });

  const newPrice = Number(price);
  const priceError =
    !editing || !price
      ? undefined
      : newPrice >= editing.price
        ? `Debe ser menor que ${money(editing.price)}`
        : newPrice <= editing.cost
          ? `Pierdes plata: prepararlo cuesta ${money(editing.cost)}`
          : undefined;

  return (
    <>
      <PageHeader
        title="Ofertas sugeridas"
        breadcrumb={{ label: "Menú" }}
        subtitle="Productos con 15 días o más sin venderse en Fluvi y un precio para moverlos sin perder"
        actions={
          <Button variant="secondary" size="sm" icon={<RefreshCw className="size-4" />} loading={busy === "review"} onClick={() => void review()}>
            Revisar ahora
          </Button>
        }
      />

      {!data ? (
        <p className="rounded-md bg-danger-soft px-4 py-3 text-sm font-semibold text-danger">{initialError}</p>
      ) : (
        <>
          {data.pending.length === 0 ? (
            <div className="flex flex-col items-center gap-3 px-4 py-10 text-center">
              <span className="flex size-12 items-center justify-center rounded-full bg-surface-muted text-ink-secondary">
                <Tag className="size-6" aria-hidden="true" />
              </span>
              <div className="space-y-1">
                <p className="font-bold text-ink">No hay ofertas por revisar</p>
                <p className="text-sm text-ink-secondary">Revisamos tu menú cada día y te avisamos cuando algo deje de venderse.</p>
              </div>
            </div>
          ) : (
            <ul className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
              {data.pending.map((o) => (
                <li key={o.id} className="flex flex-col gap-3 rounded-lg border border-line bg-surface-card p-3 md:p-4">
                  <div>
                    <p className="font-extrabold text-ink">{o.product.name}</p>
                    <p className="text-xs text-ink-secondary">{o.daysIdle} días sin venderse</p>
                  </div>
                  <div className="flex items-end justify-between gap-3">
                    <p className="flex items-baseline gap-2">
                      <span className="text-xl font-extrabold text-ink">{money(o.suggestedPrice)}</span>
                      <span className="text-sm text-ink-secondary line-through">{money(o.price)}</span>
                      <span className="rounded-full bg-brand-accent px-2 py-0.5 text-[11px] font-extrabold text-ink">
                        -{percent(o.price, o.suggestedPrice)}%
                      </span>
                    </p>
                    <p className="shrink-0 text-right text-xs text-ink-secondary">
                      Ganas <b className="text-success">{money(o.suggestedPrice - o.cost)}</b>
                      <br />
                      cuesta {money(o.cost)}
                    </p>
                  </div>
                  <Button fullWidth disabled={busy !== null} loading={busy === `apply${o.id}`} onClick={() => void run(`apply${o.id}`, () => applyOffer(o.id))}>
                    Poner en oferta
                  </Button>
                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      variant="secondary"
                      disabled={busy !== null}
                      onClick={() => {
                        setPrice(String(o.suggestedPrice));
                        setEditing(o);
                      }}
                    >
                      Cambiar precio
                    </Button>
                    <Button variant="ghost" disabled={busy !== null} onClick={() => void run(`dismiss${o.id}`, () => dismissOffer(o.id))}>
                      Descartar
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}

          {withoutRecipe > 0 && (
            <p className="rounded-md bg-warning-soft px-3 py-2.5 text-sm text-ink">
              {withoutRecipe === 1 ? "1 producto no tiene" : `${withoutRecipe} productos no tienen`} receta con costos, así que no podemos
              calcular su oferta.{" "}
              <Link href="/admin/productos" className="font-bold underline">
                Agregar recetas
              </Link>
            </p>
          )}

          {data.applied.length > 0 && (
            <section>
              <h2 className="pb-1 text-base font-extrabold text-ink">En oferta ahora</h2>
              <ul className="divide-y divide-line">
                {data.applied.map((o) => (
                  <li key={o.id} className="flex items-center justify-between gap-3 py-2.5">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-ink">{o.product.name}</p>
                      <p className="text-xs text-ink-secondary">
                        {money(o.product.discount)} · {o.sold === 0 ? "sin ventas todavía" : `${o.sold} ${o.sold === 1 ? "vendido" : "vendidos"} en oferta`}
                      </p>
                    </div>
                    <Button variant="secondary" size="sm" disabled={busy !== null} loading={busy === `end${o.id}`} onClick={() => void run(`end${o.id}`, () => endOffer(o.id))}>
                      Terminar
                    </Button>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <div className="flex items-center justify-between gap-4 border-t border-line pt-4">
            <div>
              <p className="text-sm font-bold text-ink">Correo semanal</p>
              <p className="text-xs text-ink-secondary">Un resumen con las ofertas por revisar, máximo una vez por semana.</p>
            </div>
            <Switch
              checked={data.offersEmail}
              disabled={busy !== null}
              aria-label="Correo semanal de ofertas"
              onChange={(next) => void run("email", () => setOffersEmail(next))}
            />
          </div>
        </>
      )}

      <DialogShell
        open={editing !== null}
        onClose={() => setEditing(null)}
        title={editing ? `Precio de oferta: ${editing.product.name}` : ""}
        description={editing ? `Hoy vale ${money(editing.price)} y prepararlo cuesta ${money(editing.cost)}.` : undefined}
        footer={
          <Button
            size="lg"
            fullWidth
            disabled={!newPrice || Boolean(priceError)}
            loading={busy !== null}
            onClick={async () => {
              if (editing && (await run(`apply${editing.id}`, () => applyOffer(editing.id, newPrice)))) setEditing(null);
            }}
          >
            {newPrice && !priceError ? `Poner en oferta a ${money(newPrice)}` : "Poner en oferta"}
          </Button>
        }
      >
        <TextField
          label="Nuevo precio"
          prefix="$"
          inputMode="numeric"
          value={price}
          onChange={(e) => setPrice(e.target.value.replace(/\D/g, "").slice(0, 9))}
          error={priceError}
          help={editing && newPrice ? `Ganas ${money(newPrice - editing.cost)} por unidad` : undefined}
        />
      </DialogShell>
    </>
  );
}

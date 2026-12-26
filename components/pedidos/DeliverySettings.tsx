"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertTriangle, Bike } from "lucide-react";
import { saveDeliveryConfig } from "@/actions/delivery/delivery-actions";
import { Button, Card, SelectField, Switch, TextField } from "@/components/ui/fluvi";
import { toast } from "@/src/lib/toast";
import type { Branch, DeliveryConfig } from "@/src/schemas";

/** Misma fórmula que fluvi_backend/src/utils/delivery.ts (el backend es el que cobra). */
function feeForKm(km: number, c: DeliveryConfig) {
  const raw = c.deliveryBaseFee + c.deliveryPricePerKm * km;
  const step = c.deliveryRoundTo > 0 ? c.deliveryRoundTo : 1;
  return Math.max(c.deliveryMinFee, Math.ceil(raw / step - 1e-9) * step);
}

const money = (n: number) =>
  new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 }).format(n);

type Draft = Record<keyof Omit<DeliveryConfig, "deliveryByDistance">, string> & { deliveryByDistance: boolean };

const toDraft = (c: DeliveryConfig): Draft => ({
  deliveryByDistance: c.deliveryByDistance,
  deliveryPricePerKm: String(c.deliveryPricePerKm),
  deliveryBaseFee: String(c.deliveryBaseFee),
  deliveryMinFee: String(c.deliveryMinFee),
  deliveryRoundTo: String(c.deliveryRoundTo),
  deliveryRouteFactor: String(c.deliveryRouteFactor),
  deliveryMaxKm: c.deliveryMaxKm == null ? "" : String(c.deliveryMaxKm),
  deliveryFreeFrom: c.deliveryFreeFrom == null ? "" : String(c.deliveryFreeFrom),
});

const digits = (v: string) => v.replace(/\D/g, "");
const decimal = (v: string) => v.replace(",", ".").replace(/[^\d.]/g, "");

function fromDraft(d: Draft): DeliveryConfig {
  return {
    deliveryByDistance: d.deliveryByDistance,
    deliveryPricePerKm: Number(d.deliveryPricePerKm || 0),
    deliveryBaseFee: Number(d.deliveryBaseFee || 0),
    deliveryMinFee: Number(d.deliveryMinFee || 0),
    deliveryRoundTo: Number(d.deliveryRoundTo || 0),
    deliveryRouteFactor: Number(d.deliveryRouteFactor || 1),
    deliveryMaxKm: d.deliveryMaxKm ? Number(d.deliveryMaxKm) : null,
    deliveryFreeFrom: d.deliveryFreeFrom ? Number(d.deliveryFreeFrom) : null,
  };
}

/**
 * Domicilio por distancia: precio por km (3.000 por defecto), mínimo, redondeo, factor de recorrido,
 * distancia máxima y domicilio gratis. Se calcula con la ubicación de la tienda y la del cliente
 * (en línea recta × factor), sin APIs de mapas pagas.
 */
export default function DeliverySettings({ config, branches }: { config: DeliveryConfig; branches: Branch[] }) {
  const router = useRouter();
  const [draft, setDraft] = useState<Draft>(() => toDraft(config));
  const [saving, setSaving] = useState(false);
  const current = fromDraft(draft);
  const dirty = JSON.stringify(current) !== JSON.stringify(config);
  const missing = branches.filter((b) => b.latitude == null || b.longitude == null);

  const set = (k: keyof Draft, v: string | boolean) => setDraft((d) => ({ ...d, [k]: v }));

  const examples = useMemo(
    () =>
      [1, 2, 3, 5, 8].map((straight) => {
        const km = Math.round(straight * current.deliveryRouteFactor * 10) / 10;
        const out = current.deliveryMaxKm != null && km > current.deliveryMaxKm;
        return { straight, km, out, fee: out ? 0 : feeForKm(km, current) };
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [JSON.stringify(current)]
  );

  const save = async () => {
    setSaving(true);
    const res = await saveDeliveryConfig(current);
    setSaving(false);
    if (!res.ok) {
      toast.error(res.error);
      return;
    }
    toast.success(res.message);
    router.refresh();
  };

  return (
    <Card
      title="Domicilio"
      description="Cobra el domicilio según la distancia entre tu tienda y la dirección del cliente."
    >
      <div className="flex flex-col gap-5">
        <div className="flex items-center gap-3 rounded-md border border-line p-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-sm bg-brand-soft text-brand-primary">
            <Bike className="size-5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold text-ink">Cobrar domicilio por distancia</p>
            <p className="text-xs text-ink-secondary">
              {draft.deliveryByDistance
                ? "El menú calcula el domicilio y lo suma al total."
                : "Apagado: el domicilio queda «por confirmar», como hasta ahora."}
            </p>
          </div>
          <Switch
            checked={draft.deliveryByDistance}
            onChange={(next) => set("deliveryByDistance", next)}
            aria-label="Cobrar domicilio por distancia"
            tone="success"
          />
        </div>

        {draft.deliveryByDistance && missing.length > 0 ? (
          <p className="flex items-start gap-2 rounded-md bg-warning-soft p-3 text-[13px] text-warning">
            <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden />
            <span>
              {missing.length === branches.length ? "Tus tiendas no tienen" : `${missing.map((b) => b.name).join(", ")} no tiene(n)`}{" "}
              ubicación. Sin ella el domicilio queda «por confirmar».{" "}
              <Link href="/admin/tiendas" className="font-bold underline underline-offset-2">
                Agregar ubicación
              </Link>
            </span>
          </p>
        ) : null}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <TextField
            label="Precio por km"
            prefix="$"
            inputMode="numeric"
            value={draft.deliveryPricePerKm}
            onChange={(e) => set("deliveryPricePerKm", digits(e.target.value))}
          />
          <TextField
            label="Tarifa mínima"
            prefix="$"
            inputMode="numeric"
            value={draft.deliveryMinFee}
            onChange={(e) => set("deliveryMinFee", digits(e.target.value))}
            help="Lo menos que cobras, aunque el cliente esté muy cerca."
          />
          <SelectField label="Redondear hacia arriba a" value={draft.deliveryRoundTo} onChange={(e) => set("deliveryRoundTo", e.target.value)}>
            <option value="0">Sin redondeo</option>
            <option value="100">$100</option>
            <option value="500">$500</option>
            <option value="1000">$1.000</option>
          </SelectField>
          <TextField
            label="Factor de recorrido"
            inputMode="decimal"
            value={draft.deliveryRouteFactor}
            onChange={(e) => set("deliveryRouteFactor", decimal(e.target.value))}
            help="Por calles siempre es más largo que en línea recta. 1,3 = 30 % más."
          />
          <TextField
            label="Distancia máxima (opcional)"
            inputMode="decimal"
            placeholder="Sin límite"
            value={draft.deliveryMaxKm}
            onChange={(e) => set("deliveryMaxKm", decimal(e.target.value))}
            help="En km. Más lejos, el menú no deja pedir a domicilio."
          />
          <TextField
            label="Domicilio gratis desde (opcional)"
            prefix="$"
            inputMode="numeric"
            placeholder="Nunca"
            value={draft.deliveryFreeFrom}
            onChange={(e) => set("deliveryFreeFrom", digits(e.target.value))}
            help="Pedidos desde este valor no pagan domicilio."
          />
          <TextField
            label="Tarifa base (opcional)"
            prefix="$"
            inputMode="numeric"
            value={draft.deliveryBaseFee}
            onChange={(e) => set("deliveryBaseFee", digits(e.target.value))}
            help="Valor fijo que se suma antes de los km. Déjalo en 0 si solo cobras por km."
          />
        </div>

        <div className="rounded-md border border-line">
          <p className="border-b border-line px-3 py-2 text-xs font-bold text-ink-secondary">Así se cobraría</p>
          <ul className="divide-y divide-line text-[13px]">
            {examples.map((e) => (
              <li key={e.straight} className="flex items-center justify-between gap-3 px-3 py-2">
                <span className="text-ink-secondary">
                  {e.straight} km en línea recta → <b className="text-ink">{e.km.toLocaleString("es-CO")} km</b> de recorrido
                </span>
                <span className="font-bold text-ink">{e.out ? "Fuera de cobertura" : money(e.fee)}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex justify-end">
          <Button onClick={save} loading={saving} disabled={!dirty || saving}>
            Guardar domicilio
          </Button>
        </div>
      </div>
    </Card>
  );
}

"use client";

import { useEffect, useState } from "react";
import { BookOpen, Download, Lock, Share2 } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { getCartaStats, type CartaStats } from "@/actions/carta/carta-actions";
import { Card } from "@/components/ui/fluvi";
import { useCanOperate } from "@/store/usePlanStore";
import { useBusinessStore } from "@/store/useBusinessStore";
import { upgradeWhatsappUrl } from "@/components/plan/UpgradeCard";

function Stat({ icon: Icon, label, value }: { icon: LucideIcon; label: string; value: number }) {
  return (
    <div className="flex flex-col gap-1 rounded-md border border-line p-3">
      <span className="flex items-center gap-1.5 text-xs font-semibold text-ink-secondary">
        <Icon className="size-3.5" strokeWidth={2} aria-hidden />
        {label}
      </span>
      <span className="text-[24px] font-extrabold leading-7 text-ink">{value.toLocaleString("es-CO")}</span>
    </div>
  );
}

/** Barras de aperturas por día (últimos 30 días). */
function Bars({ series }: { series: CartaStats["series"] }) {
  const max = Math.max(1, ...series.map((d) => d.opens));
  return (
    <div className="mt-4">
      <div className="flex h-16 items-end gap-[3px]" role="img" aria-label="Aperturas de la carta por día">
        {series.map((d) => (
          <span
            key={d.date}
            title={`${d.date}: ${d.opens} aperturas`}
            className="flex-1 rounded-t-[2px] bg-brand-primary/80"
            style={{ height: `${Math.max(4, (d.opens / max) * 100)}%`, opacity: d.opens ? 1 : 0.25 }}
          />
        ))}
      </div>
      <div className="mt-1 flex justify-between text-[11px] text-ink-secondary">
        <span>Hace {series.length} días</span>
        <span>Hoy</span>
      </div>
    </div>
  );
}

/**
 * Uso de la carta estilo PDF: aperturas, descargas y veces compartida (Premium).
 * En planes sin pedidos en línea se muestra la invitación a Premium.
 */
export default function CartaStatsCard() {
  const canOperate = useCanOperate();
  const businessName = useBusinessStore((s) => s.business?.name);
  const [state, setState] = useState<{ loading: boolean; stats: CartaStats | null; locked: boolean }>({
    loading: true,
    stats: null,
    locked: false,
  });

  useEffect(() => {
    if (!canOperate) return;
    let alive = true;
    getCartaStats(30).then((r) => alive && setState({ loading: false, ...r }));
    return () => {
      alive = false;
    };
  }, [canOperate]);

  if (!canOperate || state.locked) {
    return (
      <Card title="Uso de la carta" description="Cuántas personas abren tu carta, la descargan y la comparten.">
        <div className="flex items-start gap-3 rounded-md bg-surface-muted p-3">
          <Lock className="mt-0.5 size-4 shrink-0 text-ink-secondary" strokeWidth={2} aria-hidden />
          <p className="text-[13px] text-ink">
            Las estadísticas de la carta son parte del plan Premium.{" "}
            <a
              href={upgradeWhatsappUrl(businessName)}
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold text-brand-primary hover:underline"
            >
              Quiero Premium
            </a>
          </p>
        </div>
      </Card>
    );
  }

  const t = state.stats?.totals;
  return (
    <Card title="Uso de la carta" description="Últimos 30 días. No cuenta tus propias visitas desde la vista previa.">
      {state.loading ? (
        <p className="text-sm text-ink-secondary">Cargando…</p>
      ) : !state.stats ? (
        <p className="text-sm text-ink-secondary">No pudimos cargar las estadísticas. Intenta recargar la página.</p>
      ) : (
        <>
          <div className="grid grid-cols-3 gap-2.5">
            <Stat icon={BookOpen} label="Aperturas" value={t?.opens ?? 0} />
            <Stat icon={Download} label="Descargas" value={t?.downloads ?? 0} />
            <Stat icon={Share2} label="Compartida" value={t?.shares ?? 0} />
          </div>
          <Bars series={state.stats.series} />
        </>
      )}
    </Card>
  );
}

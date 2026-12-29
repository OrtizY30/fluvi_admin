"use client";

import { useCallback, useEffect, useState } from "react";
import { BellOff, BellRing, Share, SquarePlus, X } from "lucide-react";
import { sendTestPush } from "@/actions/push/push-actions";
import { Button } from "@/components/ui/fluvi";
import DialogShell from "@/components/inventory/DialogShell";
import { disablePush, enablePush, getPushState, type PushState } from "@/src/lib/push";
import { toast } from "@/src/lib/toast";

const DISMISSED_KEY = "fluvi-push-prompt-dismissed";

/**
 * Notificaciones del teléfono en Pedidos: botón con el estado, invitación a activarlas
 * y, en iPhone, los pasos para agregar Fluvi a la pantalla de inicio.
 */
export default function PushSettings() {
  const [state, setState] = useState<PushState | null>(null);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [dismissed, setDismissed] = useState(true);

  const refresh = useCallback(() => {
    getPushState()
      .then(setState)
      .catch(() => setState("unsupported"));
  }, []);

  useEffect(() => {
    refresh();
    try {
      setDismissed(localStorage.getItem(DISMISSED_KEY) === "1");
    } catch {
      setDismissed(false);
    }
  }, [refresh]);

  const dismiss = () => {
    setDismissed(true);
    try {
      localStorage.setItem(DISMISSED_KEY, "1");
    } catch {
      // Sin almacenamiento: se vuelve a mostrar la próxima vez.
    }
  };

  const turnOn = async () => {
    setBusy(true);
    const res = await enablePush();
    setBusy(false);
    if (res.ok) toast.success("Notificaciones activadas");
    else toast.error(res.error);
    refresh();
  };

  const turnOff = async () => {
    setBusy(true);
    try {
      await disablePush();
      toast.success("Notificaciones desactivadas");
    } catch {
      toast.error("No se pudieron desactivar");
    }
    setBusy(false);
    refresh();
  };

  const test = async () => {
    setBusy(true);
    const res = await sendTestPush();
    setBusy(false);
    if (res.ok) toast.success(res.message);
    else toast.error(res.error);
  };

  if (state === null) return null;
  const on = state === "on";
  const showPrompt = !on && !dismissed && state !== "unsupported";

  return (
    <>
      <Button
        variant="secondary"
        size="sm"
        className={showPrompt ? "max-md:hidden" : undefined}
        icon={on ? <BellRing className="size-4 text-success" /> : <BellOff className="size-4" />}
        onClick={() => setOpen(true)}
      >
        {on ? "Avisos activos" : "Activar avisos"}
      </Button>

      {showPrompt && (
        <div className="order-last flex w-full items-center gap-2 rounded-md bg-info-soft py-1 pl-3 pr-1 text-info">
          <button type="button" onClick={() => setOpen(true)} className="min-w-0 flex-1 cursor-pointer py-1.5 text-left text-[13px] font-semibold">
            Recibe los pedidos aunque el teléfono esté bloqueado. <span className="font-extrabold underline">Cómo activarlo</span>
          </button>
          <button
            type="button"
            onClick={dismiss}
            aria-label="Ocultar sugerencia"
            className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-md"
          >
            <X className="size-4" />
          </button>
        </div>
      )}

      <DialogShell
        open={open}
        onClose={() => setOpen(false)}
        title="Avisos en este teléfono"
        description="Te avisamos cuando entra un pedido y cuando uno lleva 15 minutos esperando, aunque el teléfono esté bloqueado."
        icon={<BellRing className="size-5" />}
        footer={
          on ? (
            <>
              <Button variant="ghost" onClick={() => void turnOff()} disabled={busy}>
                Desactivar
              </Button>
              <Button onClick={() => void test()} loading={busy}>
                Enviar prueba
              </Button>
            </>
          ) : state === "off" ? (
            <Button onClick={() => void turnOn()} loading={busy}>
              Activar avisos
            </Button>
          ) : (
            <Button variant="secondary" onClick={() => setOpen(false)}>
              Entendido
            </Button>
          )
        }
      >
        {state === "install" && (
          <ol className="flex flex-col gap-3 text-sm text-ink">
            <Step n={1}>
              En Safari toca <b>Compartir</b> <Share className="inline size-4 align-text-bottom" aria-hidden />.
            </Step>
            <Step n={2}>
              Elige <b>Agregar a inicio</b> <SquarePlus className="inline size-4 align-text-bottom" aria-hidden />.
            </Step>
            <Step n={3}>
              Abre Fluvi desde el ícono nuevo, inicia sesión y vuelve aquí para tocar <b>Activar avisos</b>.
            </Step>
            <li className="text-xs text-ink-secondary">Apple solo permite estos avisos con iOS 16.4 o más reciente.</li>
          </ol>
        )}
        {state === "denied" && (
          <p className="text-sm text-ink">
            Los avisos están bloqueados. Actívalos en los ajustes de notificaciones del teléfono o del navegador para
            Fluvi y vuelve a abrir esta pantalla.
          </p>
        )}
        {state === "unsupported" && (
          <p className="text-sm text-ink">Este navegador no permite avisos. Prueba con Chrome en Android o Safari en iPhone.</p>
        )}
      </DialogShell>
    </>
  );
}

function Step({ n, children }: { n: number; children: React.ReactNode }) {
  return (
    <li className="flex items-start gap-3">
      <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-brand-soft text-xs font-extrabold text-brand-primary">
        {n}
      </span>
      <span className="pt-0.5">{children}</span>
    </li>
  );
}

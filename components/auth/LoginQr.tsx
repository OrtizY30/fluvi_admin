"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import QRCode from "react-qr-code";
import { CheckCircle2, RefreshCw, Smartphone } from "lucide-react";
import { loginQrUrl } from "@/src/lib/login-qr";

type Ticket = { code: string; secret: string; expiresInMs: number };
type Phase = "loading" | "ready" | "scanned" | "ok" | "paused" | "error";

const POLL_MS = 2000;
/** Códigos que se renuevan solos (unos 10 min); después se pide tocar, para no dejar la pantalla consultando sin fin. */
const MAX_ROUNDS = 5;

async function post(body: object): Promise<Record<string, unknown> | null> {
  try {
    const res = await fetch("/auth/qr", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    return res.ok ? await res.json() : null;
  } catch {
    return null;
  }
}

/** QR del login (de tablet en adelante): se escanea con un teléfono que ya tenga la sesión abierta. */
export default function LoginQr() {
  const [phase, setPhase] = useState<Phase>("loading");
  const [url, setUrl] = useState<string | null>(null);
  const run = useRef(0);

  const start = useCallback(async () => {
    const id = ++run.current;
    const live = () => run.current === id;
    const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

    for (let round = 0; round < MAX_ROUNDS && live(); round++) {
      setPhase("loading");
      const ticket = (await post({})) as Ticket | null;
      if (!live()) return;
      if (!ticket?.code) return setPhase("error");
      setUrl(loginQrUrl(window.location.origin, ticket.code));
      setPhase("ready");

      let status = "PENDING";
      // El servidor es quien vence el código; el tope local solo cubre una red caída.
      const limit = Date.now() + ticket.expiresInMs * 3;
      while (live() && Date.now() < limit) {
        await wait(POLL_MS);
        if (!live()) return;
        if (document.visibilityState !== "visible") continue;
        const res = await post({ code: ticket.code, secret: ticket.secret });
        if (!live()) return;
        if (!res) continue;
        status = String(res.status);
        if (status === "SCANNED") setPhase("scanned");
        if (status === "OK") {
          setPhase("ok");
          window.location.assign("/admin/productos");
          return;
        }
        if (status === "EXPIRED" || status === "DENIED") break;
      }
    }
    if (live()) setPhase("paused");
  }, []);

  // En el teléfono no se muestra: ahí no se pide ningún código.
  useEffect(() => {
    const wide = window.matchMedia("(min-width: 768px)");
    const sync = () => {
      if (wide.matches) void start();
      else run.current++;
    };
    sync();
    wide.addEventListener("change", sync);
    return () => {
      run.current++;
      wide.removeEventListener("change", sync);
    };
  }, [start]);

  const covered = phase !== "ready";
  return (
    <div className="hidden w-[216px] flex-col items-center gap-3 border-l border-line pl-7 text-center md:flex">
      <div className="relative size-[184px] rounded-lg border border-line bg-white p-3">
        {url && <QRCode value={url} size={158} level="M" aria-label="Código QR para iniciar sesión" />}
        {covered && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 rounded-lg bg-white/95 p-3" role="status">
            {phase === "loading" && <span className="size-full animate-pulse rounded-md bg-surface-muted" aria-label="Cargando código" />}
            {phase === "scanned" && (
              <>
                <Smartphone className="size-8 text-brand-primary" />
                <span className="text-sm font-bold text-ink">Confirma en tu teléfono</span>
              </>
            )}
            {phase === "ok" && (
              <>
                <CheckCircle2 className="size-8 text-success" />
                <span className="text-sm font-bold text-ink">Entrando…</span>
              </>
            )}
            {(phase === "paused" || phase === "error") && (
              <button
                type="button"
                onClick={() => void start()}
                className="flex cursor-pointer flex-col items-center gap-2 rounded-md p-3 text-sm font-bold text-brand-primary"
              >
                <RefreshCw className="size-7" />
                {phase === "error" ? "No cargó. Reintentar" : "Mostrar un código nuevo"}
              </button>
            )}
          </div>
        )}
      </div>
      <div>
        <p className="text-sm font-extrabold text-ink">Entra con tu teléfono</p>
        <p className="mt-1 text-xs leading-snug text-ink-secondary">
          En Fluvi abre <b className="text-ink">Configuración → Iniciar sesión en un PC</b> y escanea este código.
        </p>
      </div>
    </div>
  );
}

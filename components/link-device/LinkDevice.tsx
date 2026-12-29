"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Monitor, QrCode, ShieldAlert } from "lucide-react";
import { answerLoginQr, scanLoginQr } from "@/actions/link-device/link-device-actions";
import { Button, Card } from "@/components/ui/fluvi";
import QrScanner from "./QrScanner";

type Step =
  | { name: "intro"; error?: string }
  | { name: "scanning" }
  | { name: "checking" }
  | { name: "confirm"; code: string; device: string | null }
  | { name: "done"; device: string | null }
  | { name: "denied" };

const OFFLINE = "No hay conexión. Revisa tu internet e intenta de nuevo.";

/** Aprobar desde el teléfono el inicio de sesión de un computador que muestra el QR del login. */
export default function LinkDevice({ initialCode, account }: { initialCode: string | null; account: string }) {
  const [step, setStep] = useState<Step>(initialCode ? { name: "checking" } : { name: "intro" });
  const [answering, setAnswering] = useState<"yes" | "no" | null>(null);
  const router = useRouter();
  const opened = useRef(false);

  const check = useCallback(async (code: string) => {
    setStep({ name: "checking" });
    const res = await scanLoginQr(code).catch(() => null);
    if (!res) setStep({ name: "intro", error: OFFLINE });
    else if (!res.ok) setStep({ name: "intro", error: res.error });
    else setStep({ name: "confirm", code, device: res.data.device });
  }, []);

  // Llegó desde la cámara del teléfono con el código en la dirección
  useEffect(() => {
    if (!initialCode || opened.current) return;
    opened.current = true;
    router.replace("/admin/vincular", { scroll: false });
    void check(initialCode);
  }, [check, initialCode, router]);

  const answer = async (approve: boolean) => {
    if (step.name !== "confirm") return;
    setAnswering(approve ? "yes" : "no");
    const res = await answerLoginQr(step.code, approve).catch(() => null);
    setAnswering(null);
    if (!res) setStep({ name: "intro", error: OFFLINE });
    else if (!res.ok) setStep({ name: "intro", error: res.error });
    else setStep(approve ? { name: "done", device: step.device } : { name: "denied" });
  };

  return (
    <Card className="mx-auto w-full max-w-lg">
      {step.name === "intro" && (
        <div className="flex flex-col items-center gap-4 text-center">
          {step.error && (
            <p role="alert" className="w-full rounded-md bg-warning-soft px-4 py-3 text-sm font-semibold text-warning">
              {step.error}
            </p>
          )}
          <span className="flex size-14 items-center justify-center rounded-full bg-brand-soft text-brand-primary">
            <QrCode className="size-7" />
          </span>
          <ol className="list-decimal space-y-1.5 pl-5 text-left text-sm text-ink">
            <li>En el computador abre el inicio de sesión de Fluvi.</li>
            <li>Toca «Escanear código» y apunta al QR que sale ahí.</li>
            <li>Confirma y el computador entra solo.</li>
          </ol>
          <Button size="lg" fullWidth onClick={() => setStep({ name: "scanning" })}>
            Escanear código
          </Button>
        </div>
      )}

      {step.name === "scanning" && (
        <div className="flex flex-col gap-4">
          <QrScanner onCode={(code) => void check(code)} onError={(error) => setStep({ name: "intro", error })} />
          <Button variant="secondary" fullWidth onClick={() => setStep({ name: "intro" })}>
            Cancelar
          </Button>
        </div>
      )}

      {step.name === "checking" && (
        <p role="status" className="py-10 text-center text-sm font-semibold text-ink-secondary">
          Revisando el código…
        </p>
      )}

      {step.name === "confirm" && (
        <div className="flex flex-col items-center gap-4 text-center">
          <span className="flex size-14 items-center justify-center rounded-full bg-brand-soft text-brand-primary">
            <Monitor className="size-7" />
          </span>
          <div>
            <h2 className="text-lg font-extrabold text-ink">¿Iniciar sesión en este equipo?</h2>
            <p className="mt-1 text-base font-bold text-ink">{step.device ?? "Equipo sin identificar"}</p>
            <p className="mt-1 text-sm text-ink-secondary">Entrará a la cuenta de {account}.</p>
          </div>
          <p className="flex items-start gap-2 rounded-md bg-warning-soft px-4 py-3 text-left text-sm font-semibold text-warning">
            <ShieldAlert className="mt-0.5 size-4 shrink-0" />
            Confirma solo si tienes ese computador al frente. Si alguien te mandó este código, no lo apruebes.
          </p>
          <div className="flex w-full flex-col gap-2">
            <Button size="lg" fullWidth loading={answering === "yes"} disabled={answering !== null} onClick={() => void answer(true)}>
              Sí, iniciar sesión
            </Button>
            <Button variant="secondary" fullWidth loading={answering === "no"} disabled={answering !== null} onClick={() => void answer(false)}>
              No fui yo
            </Button>
          </div>
        </div>
      )}

      {(step.name === "done" || step.name === "denied") && (
        <div className="flex flex-col items-center gap-4 text-center" role="status">
          {step.name === "done" ? (
            <CheckCircle2 className="size-14 text-success" />
          ) : (
            <ShieldAlert className="size-14 text-warning" />
          )}
          <div>
            <h2 className="text-lg font-extrabold text-ink">{step.name === "done" ? "Listo, ya puedes usar el computador" : "No se inició sesión"}</h2>
            <p className="mt-1 text-sm text-ink-secondary">
              {step.name === "done"
                ? "Si no es tuyo, cierra la sesión ahí al terminar."
                : "Ese computador no entró a tu cuenta."}
            </p>
          </div>
          <Button variant="secondary" fullWidth onClick={() => setStep({ name: "intro" })}>
            Escanear otro
          </Button>
        </div>
      )}
    </Card>
  );
}

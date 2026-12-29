"use client";

import { useEffect, useRef, useState } from "react";
import { readLoginQr } from "@/src/lib/login-qr";

/** Cámara trasera leyendo QR. Avisa una sola vez, con el primer código de inicio de sesión que vea. */
export default function QrScanner({ onCode, onError }: { onCode: (code: string) => void; onError: (message: string) => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [wrongQr, setWrongQr] = useState(false);
  const handlers = useRef({ onCode, onError });
  useEffect(() => {
    handlers.current = { onCode, onError };
  });

  useEffect(() => {
    let stream: MediaStream | null = null;
    let timer: ReturnType<typeof setTimeout> | null = null;
    let stopped = false;
    const stop = () => {
      stopped = true;
      if (timer) clearTimeout(timer);
      stream?.getTracks().forEach((t) => t.stop());
    };

    void (async () => {
      try {
        if (!navigator.mediaDevices?.getUserMedia) throw new Error("sin cámara");
        const [{ default: jsQR }, media] = await Promise.all([
          import("jsqr"),
          navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" }, audio: false }),
        ]);
        stream = media;
        const video = videoRef.current;
        if (stopped || !video) return stop();
        video.srcObject = media;
        await video.play();

        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d", { willReadFrequently: true });
        const tick = () => {
          if (stopped || !ctx) return;
          if (video.videoWidth > 0) {
            // 640 px bastan para leerlo y no calientan el teléfono
            const scale = Math.min(1, 640 / Math.max(video.videoWidth, video.videoHeight));
            canvas.width = Math.round(video.videoWidth * scale);
            canvas.height = Math.round(video.videoHeight * scale);
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
            const image = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const found = jsQR(image.data, image.width, image.height, { inversionAttempts: "dontInvert" });
            if (found?.data) {
              const code = readLoginQr(found.data);
              if (code) {
                stop();
                handlers.current.onCode(code);
                return;
              }
              setWrongQr(true);
            }
          }
          timer = setTimeout(tick, 200);
        };
        tick();
      } catch (error) {
        if (stopped) return;
        stop();
        const denied = error instanceof DOMException && error.name === "NotAllowedError";
        handlers.current.onError(
          denied
            ? "Fluvi no tiene permiso para usar la cámara. Actívalo en los ajustes del teléfono y vuelve a intentar."
            : "No pudimos abrir la cámara de este dispositivo.",
        );
      }
    })();

    return stop;
  }, []);

  return (
    <div className="flex flex-col gap-3">
      <div className="relative mx-auto aspect-square w-full max-w-sm overflow-hidden rounded-lg bg-ink">
        <video ref={videoRef} playsInline muted className="size-full object-cover" aria-label="Cámara" />
        <div aria-hidden className="absolute inset-[14%] rounded-xl border-[3px] border-white/90 shadow-[0_0_0_999px_rgb(30_27_26/0.45)]" />
      </div>
      <p role="status" className="text-center text-sm font-semibold text-ink-secondary">
        {wrongQr ? "Ese QR es otro. Apunta al que sale en el login de Fluvi." : "Apunta al código que sale en el computador."}
      </p>
    </div>
  );
}

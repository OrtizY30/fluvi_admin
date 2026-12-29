"use client";

import { uploadBanner } from "@/actions/profile/upload-banner-action";
import { CldUploadWidget } from "next-cloudinary";
import { useActionState } from "react";
import Image from "next/image";
import { ImageUp, MousePointerClick, Timer, Upload } from "lucide-react";
import { useActionFeedback } from "@/src/hooks/useActionFeedback";
import { Button, Card, SelectField, TextField, cn } from "@/components/ui/fluvi";
import type { BannerProductGroup } from "./BannerContent";
import { useUserStore } from "@/store/useUserStore";
import { BANNER_DELAY_MAX } from "@/src/schemas";
import BannerResetForm from "./BannerResetForm";

type BannerImageUploadProps = {
  imageUrl: string;
  setImageUrl: (url: string) => void;
  delaySeconds: number;
  setDelaySeconds: (seconds: number) => void;
  productId: number | null;
  setProductId: (id: number | null) => void;
  productGroups: BannerProductGroup[];
};

const DELAY_PRESETS = [0, 3, 5, 10];

export default function BannerImageForm({
  imageUrl,
  setImageUrl,
  delaySeconds,
  setDelaySeconds,
  productId,
  setProductId,
  productGroups,
}: BannerImageUploadProps) {
  const user = useUserStore((state) => state.user);
  const setUser = useUserStore((state) => state.setUser);
  const [state, dispatch] = useActionState(uploadBanner, {
    errors: [],
    success: "",
    data: {
      banner: imageUrl || "",
    },
  });

  useActionFeedback(state, {
    // Refleja lo guardado en la sesión para que «Guardar banner» vuelva a deshabilitarse.
    onSuccess: () => {
      if (user?.business) {
        setUser({
          ...user,
          business: {
            ...user.business,
            banner: imageUrl,
            bannerDelaySeconds: delaySeconds,
            bannerProductId: productId,
          },
        });
      }
    },
  });

  const setDelayFromInput = (raw: string) => {
    if (raw === "") return;
    const n = Math.round(Number(raw));
    if (Number.isNaN(n)) return;
    setDelaySeconds(Math.min(BANNER_DELAY_MAX, Math.max(0, n)));
  };

  return (
    <CldUploadWidget
      uploadPreset="Fluvi-app"
      options={{
        maxFiles: 1,
        cropping: true, // ✅ Activa recorte
        multiple: false, // importante
        croppingAspectRatio: 9 / 16, // 9/16 = vertical
        showSkipCropButton: false, // fuerza al usuario a recortar
      }}
      onSuccess={(result, { widget }) => {
        if (result.event === "success") {
          widget.close();
          // @ts-expect-error Prop temporarily missing types
          setImageUrl(result.info?.secure_url);
        }
      }}
    >
      {({ open }) => (
        <Card title="Imagen del banner" description="Tamaño recomendado: 1080 × 1920 px (vertical, 9:16).">
          {/* El botón "Guardar banner" del encabezado envía este formulario */}
          <form action={dispatch} id="banner-form">
            <input type="hidden" name="banner" value={imageUrl} readOnly />
            <input type="hidden" name="bannerDelaySeconds" value={delaySeconds} readOnly />
            <input type="hidden" name="bannerProductId" value={productId ?? ""} readOnly />
          </form>

          {imageUrl ? (
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
              <div className="relative aspect-[9/16] w-32 shrink-0 overflow-hidden rounded-md border border-line bg-surface-muted">
                <Image src={imageUrl} alt="Banner promocional" fill sizes="128px" className="object-cover" />
              </div>
              <div className="flex flex-col gap-3">
                <div>
                  <p className="text-sm font-bold text-ink">Tu banner está listo</p>
                  <p className="text-xs text-ink-secondary">
                    Si lo cambias, recuerda tocar «Guardar banner» para publicarlo.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => open()}
                    icon={<ImageUp className="size-4" strokeWidth={2} />}
                  >
                    Cambiar imagen
                  </Button>
                  <BannerResetForm imageUrl={imageUrl} setImageUrl={setImageUrl} />
                </div>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => open()}
              className="flex w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-line-strong bg-surface-card px-4 md:px-6 py-7 md:py-10 text-center transition-colors hover:border-brand-primary hover:bg-brand-soft/40"
            >
              <span className="flex size-12 items-center justify-center rounded-full bg-brand-soft text-brand-primary">
                <Upload className="size-5" strokeWidth={2} />
              </span>
              <span className="text-sm font-bold text-ink">Sube la imagen de tu banner</span>
              <span className="text-xs text-ink-secondary">JPG o PNG · 1080 × 1920 px</span>
            </button>
          )}

          {/* Segundos antes de mostrar el banner en el menú */}
          <div className="mt-5 border-t border-line pt-5">
            <div className="flex items-center gap-2">
              <Timer className="size-4 text-brand-primary" strokeWidth={2} />
              <p className="text-sm font-bold text-ink">¿Cuándo aparece?</p>
            </div>
            <p className="mt-1 text-xs text-ink-secondary">
              Segundos que espera el menú antes de mostrar el banner. «Al abrir» lo muestra de inmediato.
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {DELAY_PRESETS.map((seconds) => (
                <button
                  key={seconds}
                  type="button"
                  onClick={() => setDelaySeconds(seconds)}
                  aria-pressed={delaySeconds === seconds}
                  className={cn(
                    "h-9 cursor-pointer rounded-md border px-3 text-[13px] font-bold transition-colors",
                    delaySeconds === seconds
                      ? "border-brand-primary bg-brand-soft text-brand-primary"
                      : "border-line-strong bg-surface-card text-ink hover:border-brand-primary",
                  )}
                >
                  {seconds === 0 ? "Al abrir" : `${seconds} s`}
                </button>
              ))}
              <div className="flex items-center gap-2">
                <TextField
                  aria-label="Segundos personalizados"
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={BANNER_DELAY_MAX}
                  step={1}
                  value={delaySeconds}
                  onChange={(e) => setDelayFromInput(e.target.value)}
                  className="w-24"
                />
                <span className="text-xs text-ink-secondary">segundos (máx. {BANNER_DELAY_MAX})</span>
              </div>
            </div>
          </div>

          {/* Producto que se abre al tocar el banner */}
          <div className="mt-5 border-t border-line pt-5">
            <div className="flex items-center gap-2">
              <MousePointerClick className="size-4 text-brand-primary" strokeWidth={2} />
              <p className="text-sm font-bold text-ink">¿Qué pasa al tocarlo?</p>
            </div>
            <p className="mt-1 text-xs text-ink-secondary">
              Elige un producto y, cuando el cliente toque el banner, se abre ese producto en tu menú.
            </p>
            <SelectField
              aria-label="Producto del banner"
              className="mt-3 max-w-md"
              value={productId ?? ""}
              onChange={(e) => setProductId(e.target.value ? Number(e.target.value) : null)}
            >
              <option value="">Nada, solo se cierra</option>
              {productGroups.map((group) => (
                <optgroup key={group.name} label={group.name}>
                  {group.products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </optgroup>
              ))}
            </SelectField>
          </div>

          <ul className="mt-4 grid grid-cols-1 gap-1.5 text-xs text-ink-secondary sm:grid-cols-2">
            <li>• Usa textos grandes y con buen contraste.</li>
            <li>• Un mensaje corto y claro funciona mejor.</li>
            <li>• Prefiere imágenes nítidas y bien iluminadas.</li>
            <li>• Cámbialo seguido para mantener el interés.</li>
          </ul>
        </Card>
      )}
    </CldUploadWidget>
  );
}

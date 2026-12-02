"use client";

import { uploadBanner } from "@/actions/profile/upload-banner-action";
import { CldUploadWidget } from "next-cloudinary";
import { useActionState } from "react";
import Image from "next/image";
import { ImageUp, Upload } from "lucide-react";
import { useActionFeedback } from "@/src/hooks/useActionFeedback";
import { Button, Card } from "@/components/ui/fluvi";
import BannerResetForm from "./BannerResetForm";

type BannerImageUploadProps = {
  imageUrl: string;
  setImageUrl: (url: string) => void;
};
export default function BannerImageForm({ imageUrl, setImageUrl }: BannerImageUploadProps) {
  const [state, dispatch] = useActionState(uploadBanner, {
    errors: [],
    success: "",
    data: {
      banner: imageUrl || "",
    },
  });

  useActionFeedback(state);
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
              className="flex w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-line-strong bg-surface-card px-6 py-10 text-center transition-colors hover:border-brand-primary hover:bg-brand-soft/40"
            >
              <span className="flex size-12 items-center justify-center rounded-full bg-brand-soft text-brand-primary">
                <Upload className="size-5" strokeWidth={2} />
              </span>
              <span className="text-sm font-bold text-ink">Sube la imagen de tu banner</span>
              <span className="text-xs text-ink-secondary">JPG o PNG · 1080 × 1920 px</span>
            </button>
          )}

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

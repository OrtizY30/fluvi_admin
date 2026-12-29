"use client";

import { getImagetPath } from "@/src/utils";
import { Camera, Upload } from "lucide-react";
import { CldUploadWidget } from "next-cloudinary";
import Image from "next/image";
import { Dispatch, SetStateAction } from "react";

type ImageUploadProps = {
  image?: string;
  onChangeField: (field: string, value: string) => void;
  setImageUrl: Dispatch<SetStateAction<string>>;
  imageUrl?: string;
};

export default function ImageUpload({
  image,
  onChangeField,
  setImageUrl,
  imageUrl,
}: ImageUploadProps) {
  return (
    <CldUploadWidget
      uploadPreset="Fluvi-app"
      options={{
        maxFiles: 1,
        multiple: false,
        cropping: true,
        croppingAspectRatio: 1,
        showSkipCropButton: false,
      }}
      onSuccess={(result, { widget }) => {
        if (result.event === "success") {
          widget.close();

          // @ts-expect-error faltan tipos de cloudinary
          const url = result.info?.secure_url as string;

          setImageUrl(url);

          // 🔥 dispara el update del backend
          onChangeField("image", url);
        }
      }}
    >
      {({ open }) => {
        // Imagen nueva local (si existe) tiene prioridad sobre la del backend
        const src = imageUrl || (image ? getImagetPath(image) : "");
        return src ? (
          <div className="relative aspect-[16/9] w-full overflow-hidden rounded-lg border border-line bg-surface-muted">
            <Image fill src={src} alt="Imagen del producto" style={{ objectFit: "cover" }} sizes="640px" />
            <button
              type="button"
              onClick={() => open()}
              className="absolute bottom-3 right-3 z-10 inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-md bg-surface-card px-3 text-[13px] font-bold text-ink shadow-card hover:bg-surface-muted"
            >
              <Camera className="size-4" strokeWidth={2} />
              Cambiar foto
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => open()}
            className="flex w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-line-strong bg-surface-card px-4 md:px-6 py-8 text-center transition-colors hover:border-brand-primary hover:bg-brand-soft/40"
          >
            <span className="flex size-12 items-center justify-center rounded-full bg-brand-soft text-brand-primary">
              <Upload className="size-5" strokeWidth={2} />
            </span>
            <span className="text-sm font-bold text-ink">Sube una foto del producto</span>
            <span className="text-xs text-ink-secondary">JPG o PNG · formato cuadrado, mínimo 800×800 px</span>
          </button>
        );
      }}
    </CldUploadWidget>
  );
}

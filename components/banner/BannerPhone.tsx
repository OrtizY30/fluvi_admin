import Image from "next/image";
import { ImageIcon, X } from "lucide-react";
import { Badge, Card } from "@/components/ui/fluvi";

type BannerPhoneProps = {
  imageUrl: string;
  delaySeconds: number;
  productName?: string | null;
};

/** Vista previa del banner emergente dentro de un teléfono. */
export default function BannerPhone({ imageUrl, delaySeconds, productName }: BannerPhoneProps) {
  const timing =
    (delaySeconds === 0
      ? "Aparece apenas el cliente abre tu menú."
      : `Aparece ${delaySeconds} s después de abrir tu menú.`) +
    (productName ? ` Al tocarlo abre «${productName}».` : "");

  return (
    <aside className="lg:sticky lg:top-0">
      <Card
        title="Vista previa"
        description={imageUrl ? timing : "Así verán tus clientes el banner."}
        actions={imageUrl ? <Badge tone="success">Con banner</Badge> : <Badge tone="neutral">Sin banner</Badge>}
      >
        <div
          className="relative mx-auto overflow-hidden rounded-[36px] border-[7px] border-ink bg-surface-muted shadow-card"
          style={{ width: "250px", height: "500px" }}
        >
          {imageUrl ? (
            // Ventana emergente sobre el menú, como la ve el cliente
            <div className="absolute inset-0 flex items-center justify-center bg-ink/70 p-5">
              <div className="relative aspect-[9/16] w-full overflow-hidden rounded-xl shadow-card">
                <Image src={imageUrl} alt="Banner" fill sizes="210px" className="object-cover" />
                <span className="absolute right-2 top-2 flex size-7 items-center justify-center rounded-full bg-white/90 text-ink">
                  <X className="size-4" strokeWidth={2.5} />
                </span>
              </div>
            </div>
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-2 px-6 text-center text-ink-secondary">
              <ImageIcon className="size-8" strokeWidth={1.75} />
              <span className="text-xs font-semibold">Sube una imagen para ver cómo queda</span>
            </div>
          )}
        </div>
      </Card>
    </aside>
  );
}

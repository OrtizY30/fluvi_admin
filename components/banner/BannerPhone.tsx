import Image from "next/image";
import { ImageIcon } from "lucide-react";
import { Badge, Card } from "@/components/ui/fluvi";

type BannerPhoneProps = {
  imageUrl: string;
};

/** Vista previa del banner dentro de un teléfono. */
export default function BannerPhone({ imageUrl }: BannerPhoneProps) {
  return (
    <aside className="lg:sticky lg:top-0">
      <Card
        title="Vista previa"
        description="Así verán tus clientes el banner."
        actions={imageUrl ? <Badge tone="success">Con banner</Badge> : <Badge tone="neutral">Sin banner</Badge>}
      >
        <div
          className="relative mx-auto overflow-hidden rounded-[36px] border-[7px] border-ink bg-ink shadow-card"
          style={{ width: "250px", height: "500px" }}
        >
          {imageUrl ? (
            <Image src={imageUrl} alt="Banner" fill sizes="250px" className="object-cover" />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-2 bg-surface-muted px-6 text-center text-ink-secondary">
              <ImageIcon className="size-8" strokeWidth={1.75} />
              <span className="text-xs font-semibold">Sube una imagen para ver cómo queda</span>
            </div>
          )}
        </div>
      </Card>
    </aside>
  );
}

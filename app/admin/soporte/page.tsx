import PreguntasFrecuentes from "@/components/soporte/PreguntasFrecuentes";
import { PageContainer, PageHeader } from "@/components/ui/fluvi";
import { MessageCircle } from "lucide-react";
import { supportWhatsappLink } from "@/src/config/site";

// Número de soporte: NEXT_PUBLIC_SUPPORT_WHATSAPP (src/config/site.ts).
const SUPPORT_WHATSAPP = supportWhatsappLink("Hola, deseo hablar con soporte!");

export default function SoportePage() {
  return (
    <div className="flex flex-1 flex-col overflow-y-auto bg-surface-page pb-16 md:pb-0">
      <PageContainer>
        <PageHeader title="Centro de soporte" subtitle="Encuentra respuestas rápidas o habla con nuestro equipo." />

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <PreguntasFrecuentes />
          </div>

          <div className="flex flex-col gap-5">
            <section className="rounded-lg border border-success/20 bg-success-soft p-5">
              <div className="mb-3 flex size-10 items-center justify-center rounded-full bg-success text-white">
                <MessageCircle className="size-5" />
              </div>
              <h2 className="text-lg font-bold text-ink">¿Prefieres hablar con alguien?</h2>
              <p className="mt-1 text-sm text-ink-secondary">
                Escríbenos por WhatsApp y te ayudamos con tu menú, pedidos o suscripción.
              </p>
              <a
                href={SUPPORT_WHATSAPP}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 flex h-11 items-center justify-center gap-2 rounded-md bg-success text-sm font-bold text-white transition hover:brightness-90"
              >
                <MessageCircle className="size-4" />
                Escribir por WhatsApp
              </a>
            </section>
            {/* "Guías rápidas" del diseño se omite: aún no hay enlaces reales a guías. */}
          </div>
        </div>
      </PageContainer>
    </div>
  );
}

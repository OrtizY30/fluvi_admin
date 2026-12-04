import Link from "next/link";
import { AlertTriangle, Ban } from "lucide-react";
import { supportWhatsappLink } from "@/src/config/site";

type Props = {
  isSuspended?: boolean | null;
  suspendedReason?: string | null;
  subscriptionType?: string | null;
  subscriptionEnd?: Date | string | null;
};

const formatDate = (value: Date) =>
  new Intl.DateTimeFormat("es-CO", { day: "numeric", month: "long", year: "numeric" }).format(value);

/**
 * Aviso fijo arriba de todo el panel sobre el estado de la cuenta:
 * - Suspendida desde Fluvi Central (rojo): el menú no se ve y no entran pedidos.
 * - Plan vencido (amarillo): invita a renovar.
 */
export default function AccountStatusBanner({
  isSuspended,
  suspendedReason,
  subscriptionType,
  subscriptionEnd,
}: Props) {
  if (isSuspended) {
    const reason = suspendedReason?.trim();
    return (
      <div role="alert" className="flex items-start gap-3 border-b border-danger/20 bg-danger-soft px-4 py-3 text-danger md:px-6">
        <Ban className="mt-0.5 size-5 shrink-0" strokeWidth={2.25} />
        <div className="min-w-0 flex-1 text-sm">
          <p className="font-extrabold">
            Tu cuenta está suspendida: tu menú no está visible y no puedes recibir pedidos.
          </p>
          {reason && <p className="mt-0.5 font-semibold">Motivo: {reason}</p>}
          <p className="mt-0.5">
            Puedes seguir entrando a tu panel.{" "}
            <a
              href={supportWhatsappLink("Hola, mi cuenta de Fluvi aparece suspendida y necesito ayuda")}
              target="_blank"
              rel="noopener noreferrer"
              className="font-extrabold underline"
            >
              Escríbenos para reactivarla
            </a>
          </p>
        </div>
      </div>
    );
  }

  const end = subscriptionEnd ? new Date(subscriptionEnd) : null;
  const expired =
    subscriptionType !== "FREE" && end !== null && !Number.isNaN(end.getTime()) && end.getTime() < Date.now();

  if (expired) {
    return (
      <div role="status" className="flex items-start gap-3 border-b border-warning/20 bg-warning-soft px-4 py-2.5 text-warning md:px-6">
        <AlertTriangle className="mt-0.5 size-5 shrink-0" strokeWidth={2.25} />
        <p className="min-w-0 flex-1 text-sm">
          <span className="font-extrabold">Tu plan venció el {formatDate(end)}.</span> Renuévalo para seguir usando
          Fluvi sin interrupciones.{" "}
          <Link href="/admin/configuracion/suscripcion" className="font-extrabold underline">
            Ver mi plan
          </Link>
        </p>
      </div>
    );
  }

  return null;
}

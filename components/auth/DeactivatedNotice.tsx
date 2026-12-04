import { supportWhatsappLink } from "@/src/config/site";
import { AuthNotice } from "./AuthCard";

/** Cuenta desactivada desde Fluvi: no puede entrar al panel; se le indica cómo resolverlo. */
export default function DeactivatedNotice() {
  return (
    <AuthNotice tone="danger">
      Tu cuenta está desactivada, por eso no puedes entrar al panel.{" "}
      <a
        href={supportWhatsappLink("Hola, mi cuenta de Fluvi aparece desactivada y necesito ayuda")}
        target="_blank"
        rel="noopener noreferrer"
        className="font-extrabold underline"
      >
        Escríbenos para reactivarla
      </a>
    </AuthNotice>
  );
}

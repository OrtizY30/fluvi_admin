/* eslint-disable @next/next/no-img-element */
import { cn } from "./cn";

/**
 * Regla de marca: el logo de Fluvi es el LOGOTIPO solo.
 * La gota (isotipo) solo reemplaza al logotipo donde no cabe (sidebar colapsado, favicon, avatar).
 */
export function Logotipo({
  variant = "rojo",
  className,
}: {
  variant?: "rojo" | "blanco" | "tinta";
  className?: string;
}) {
  const src =
    variant === "blanco" ? "/brand/logotipo-blanco.svg" : variant === "tinta" ? "/brand/logotipo-tinta.svg" : "/brand/logotipo.svg";
  // Si el llamador pasa clases de tamaño, no mezclamos las predeterminadas (evita conflictos h/w en Tailwind).
  return (
    <img
      src={src}
      alt="Fluvi"
      width={264}
      height={104}
      className={cn("select-none", className ?? "h-9 w-auto")}
      draggable={false}
    />
  );
}

export function Isotipo({ variant = "rojo", className }: { variant?: "rojo" | "blanco"; className?: string }) {
  return (
    <img
      src={variant === "blanco" ? "/brand/gota-blanca.svg" : "/brand/gota.svg"}
      alt="Fluvi"
      width={100}
      height={124}
      className={cn("select-none", className ?? "h-8 w-auto")}
      draggable={false}
    />
  );
}

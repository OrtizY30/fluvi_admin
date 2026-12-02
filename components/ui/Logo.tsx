import { Logotipo } from "@/components/ui/fluvi";

/** @deprecated Usa `Logotipo` de `@/components/ui/fluvi`. Se mantiene por compatibilidad. */
export default function Logo({ className }: { className?: string }) {
  return <Logotipo className={className} />;
}

import type { ReactNode } from "react";
import { AlertCircle } from "lucide-react";
import { Card, cn } from "@/components/ui/fluvi";

export function SkeletonBlock({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-sm bg-surface-muted", className)} />;
}

export function KpiSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="flex flex-col gap-3 rounded-lg border border-line bg-surface-card p-5">
          <SkeletonBlock className="h-4 w-24" />
          <SkeletonBlock className="h-8 w-32" />
          <SkeletonBlock className="h-3 w-20" />
        </div>
      ))}
    </div>
  );
}

export function CardSkeleton({ title, rows = 4, chart }: { title: string; rows?: number; chart?: boolean }) {
  return (
    <Card title={title} className="h-full">
      {chart ? (
        <SkeletonBlock className="h-56 w-full" />
      ) : (
        <div className="flex flex-col gap-3">
          {Array.from({ length: rows }).map((_, i) => (
            <SkeletonBlock key={i} className="h-11 w-full" />
          ))}
        </div>
      )}
    </Card>
  );
}

/** Error aislado de una sección: la página sigue funcionando. */
export function SectionError({ message = "No pudimos cargar esta sección." }: { message?: string }) {
  return (
    <div className="flex items-center gap-2 rounded-sm bg-danger-soft px-3 py-2.5 text-sm font-semibold text-danger">
      <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
      <span>{message} Intenta recargar la página.</span>
    </div>
  );
}

export function EmptyState({ icon, title, text }: { icon: ReactNode; title: string; text: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 px-4 py-8 text-center">
      <span className="flex size-11 items-center justify-center rounded-full bg-surface-muted text-ink-secondary">
        {icon}
      </span>
      <p className="text-sm font-bold text-ink">{title}</p>
      <p className="max-w-xs text-xs text-ink-secondary">{text}</p>
    </div>
  );
}

import React from "react";

export default function Loading() {
  return (
    <div className="min-h-full flex-1 bg-surface-page">
      <div className="flex animate-pulse flex-col gap-5 px-4 py-6 md:px-8 md:py-7">
        <div className="space-y-2">
          <div className="h-3 w-24 rounded-xs bg-surface-muted" />
          <div className="h-8 w-72 rounded-sm bg-surface-muted" />
          <div className="h-4 w-96 max-w-full rounded-xs bg-surface-muted" />
        </div>
        <div className="flex gap-2">
          <div className="h-11 w-72 rounded-sm bg-surface-muted" />
          <div className="h-9 w-20 rounded-full bg-surface-muted" />
          <div className="h-9 w-24 rounded-full bg-surface-muted" />
          <div className="h-9 w-20 rounded-full bg-surface-muted" />
        </div>
        {[0, 1, 2].map((i) => (
          <div key={i} className="rounded-lg border border-line bg-surface-card">
            <div className="h-[60px] border-b border-line" />
            {[0, 1].map((j) => (
              <div key={j} className="flex items-center gap-3 px-4 py-3">
                <div className="size-16 rounded-md bg-surface-muted" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-48 rounded-xs bg-surface-muted" />
                  <div className="h-3 w-72 max-w-full rounded-xs bg-surface-muted" />
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

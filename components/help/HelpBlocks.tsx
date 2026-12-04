"use client";

import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import { AlertTriangle, ArrowRight, CheckCircle2, ChevronDown, Info, Lightbulb, PlayCircle } from "lucide-react";
import type { HelpBlock } from "@/src/lib/help";
import { cn } from "@/components/ui/fluvi";

// Renderiza los bloques de un artículo del Centro de ayuda (mismo formato que la landing).
// Texto: saltos de línea = párrafos, "- " = viñetas; en línea **negrita**, `código`, [texto](url).

const INLINE = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)\s]+\))/g;

function Inline({ text }: { text: string }) {
  const parts = text.split(INLINE).filter(Boolean);
  return (
    <>
      {parts.map((p, i) => {
        if (p.startsWith("**") && p.endsWith("**")) {
          return (
            <strong key={i} className="font-bold text-ink">
              {p.slice(2, -2)}
            </strong>
          );
        }
        if (p.startsWith("`") && p.endsWith("`")) {
          return (
            <code key={i} className="rounded-xs bg-surface-muted px-1 py-0.5 font-mono text-[0.9em] text-ink">
              {p.slice(1, -1)}
            </code>
          );
        }
        const link = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(p);
        if (link) {
          const href = link[2];
          const internal = href.startsWith("/admin");
          return internal ? (
            <Link key={i} href={href} className="font-bold text-brand-primary underline underline-offset-2">
              {link[1]}
            </Link>
          ) : (
            <a
              key={i}
              href={/^https?:\/\//.test(href) ? href : "#"}
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold text-brand-primary underline underline-offset-2"
            >
              {link[1]}
            </a>
          );
        }
        return <Fragment key={i}>{p}</Fragment>;
      })}
    </>
  );
}

/** Párrafos y viñetas a partir del texto de un bloque. */
export function RichText({ text, className }: { text: string; className?: string }) {
  const lines = text.split("\n");
  const out: ReactNode[] = [];
  let list: string[] = [];
  const flush = () => {
    if (!list.length) return;
    const items = list;
    out.push(
      <ul key={`ul${out.length}`} className="ml-4 list-disc space-y-1 marker:text-ink-disabled">
        {items.map((it, i) => (
          <li key={i}>
            <Inline text={it} />
          </li>
        ))}
      </ul>
    );
    list = [];
  };
  for (const line of lines) {
    const t = line.trim();
    if (!t) continue;
    if (t.startsWith("- ")) {
      list.push(t.slice(2));
    } else {
      flush();
      out.push(
        <p key={`p${out.length}`}>
          <Inline text={t} />
        </p>
      );
    }
  }
  flush();
  return <div className={cn("space-y-2 text-sm leading-relaxed text-ink-secondary", className)}>{out}</div>;
}

const isEmbeddable = (url: string) => /youtube\.com|youtu\.be|vimeo\.com|loom\.com/.test(url);

const embedUrl = (url: string) => {
  const yt = /(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]{6,})/.exec(url);
  if (yt) return `https://www.youtube-nocookie.com/embed/${yt[1]}`;
  const vimeo = /vimeo\.com\/(\d+)/.exec(url);
  if (vimeo) return `https://player.vimeo.com/video/${vimeo[1]}`;
  const loom = /loom\.com\/share\/([\w]+)/.exec(url);
  if (loom) return `https://www.loom.com/embed/${loom[1]}`;
  return url;
};

function Box({
  tone,
  icon,
  title,
  text,
}: {
  tone: "tip" | "warning" | "info";
  icon: ReactNode;
  title: string;
  text: string;
}) {
  const tones = {
    tip: "border-success/20 bg-success-soft",
    warning: "border-warning/25 bg-warning-soft",
    info: "border-info/20 bg-info-soft",
  };
  return (
    <div className={cn("flex gap-3 rounded-md border p-3.5", tones[tone])}>
      <span className="mt-0.5 shrink-0">{icon}</span>
      <div className="min-w-0">
        {title && <p className="mb-1 text-sm font-bold text-ink">{title}</p>}
        <RichText text={text} className="text-[13px]" />
      </div>
    </div>
  );
}

export function HelpBlocks({ blocks, onNavigate }: { blocks: HelpBlock[]; onNavigate?: () => void }) {
  let step = 0;
  return (
    <div className="flex flex-col gap-4">
      {blocks.map((b) => {
        switch (b.type) {
          case "heading":
            return (
              <h3 key={b.id} className="pt-2 text-base font-extrabold text-ink">
                {b.text}
              </h3>
            );
          case "text":
            return <RichText key={b.id} text={b.text} />;
          case "prerequisites":
            return (
              <div key={b.id} className="rounded-md border border-line bg-surface-muted p-3.5">
                <p className="mb-1.5 text-sm font-bold text-ink">Antes de empezar</p>
                <ul className="space-y-1.5">
                  {b.items.map((it, i) => (
                    <li key={i} className="flex gap-2 text-[13px] leading-relaxed text-ink-secondary">
                      <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" />
                      <span>
                        <Inline text={it} />
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          case "step": {
            step += 1;
            return (
              <div key={b.id} className="flex gap-3">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-brand-primary text-[13px] font-extrabold text-white">
                  {step}
                </span>
                <div className="min-w-0 flex-1 pt-0.5">
                  {b.title && <p className="mb-1 text-[15px] font-bold text-ink">{b.title}</p>}
                  <RichText text={b.text} />
                </div>
              </div>
            );
          }
          case "screenshot":
            if (!b.url) return null; // captura pendiente: no se muestra
            return (
              <figure key={b.id} className="flex flex-col gap-2">
                <div className="relative overflow-hidden rounded-md border border-line bg-surface-muted">
                  {/* eslint-disable-next-line @next/next/no-img-element -- imágenes externas (Cloudinary) con marcadores encima */}
                  <img src={b.url} alt={b.alt || b.caption || "Captura de pantalla"} className="block h-auto w-full" loading="lazy" />
                  {b.markers.map((m) => (
                    <span
                      key={m.n}
                      title={m.label}
                      className="absolute flex size-6 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white bg-brand-primary text-xs font-extrabold text-white shadow-card"
                      style={{ left: `${m.x}%`, top: `${m.y}%` }}
                    >
                      {m.n}
                    </span>
                  ))}
                </div>
                {(b.caption || b.markers.length > 0) && (
                  <figcaption className="text-xs text-ink-secondary">
                    {b.caption && <p className="mb-1">{b.caption}</p>}
                    {b.markers.length > 0 && (
                      <ol className="space-y-0.5">
                        {b.markers.map((m) => (
                          <li key={m.n}>
                            <span className="font-bold text-brand-primary">{m.n}.</span> {m.label}
                          </li>
                        ))}
                      </ol>
                    )}
                  </figcaption>
                )}
              </figure>
            );
          case "tip":
            return (
              <Box
                key={b.id}
                tone="tip"
                icon={<Lightbulb className="size-4 text-success" />}
                title={b.title || "Consejo"}
                text={b.text}
              />
            );
          case "warning":
            return (
              <Box
                key={b.id}
                tone="warning"
                icon={<AlertTriangle className="size-4 text-warning" />}
                title={b.title || "Importante"}
                text={b.text}
              />
            );
          case "callout":
            return <Box key={b.id} tone="info" icon={<Info className="size-4 text-info" />} title={b.title} text={b.text} />;
          case "video":
            if (!b.url) return null;
            return (
              <figure key={b.id} className="flex flex-col gap-2">
                {isEmbeddable(b.url) ? (
                  <div className="relative aspect-video overflow-hidden rounded-md border border-line bg-ink">
                    <iframe
                      src={embedUrl(b.url)}
                      title={b.caption || "Video"}
                      className="absolute inset-0 size-full"
                      allow="accelerometer; encrypted-media; picture-in-picture"
                      allowFullScreen
                      loading="lazy"
                    />
                  </div>
                ) : (
                  <a
                    href={b.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 rounded-md border border-line bg-surface-card p-3 text-sm font-bold text-ink hover:bg-surface-muted"
                  >
                    <PlayCircle className="size-5 text-brand-primary" /> {b.caption || "Ver video"}
                  </a>
                )}
                {b.caption && isEmbeddable(b.url) && <figcaption className="text-xs text-ink-secondary">{b.caption}</figcaption>}
              </figure>
            );
          case "screen":
            if (!b.path) return null;
            return (
              <Link
                key={b.id}
                href={b.path}
                onClick={onNavigate}
                className="flex items-center justify-between gap-3 rounded-md border border-brand-primary/30 bg-brand-soft px-4 py-3 text-sm font-bold text-brand-primary hover:bg-brand-soft/70"
              >
                <span>{b.label || "Ir a la pantalla"}</span>
                <ArrowRight className="size-4 shrink-0" />
              </Link>
            );
          case "table":
            return (
              <div key={b.id} className="overflow-x-auto rounded-md border border-line">
                <table className="w-full text-left text-[13px]">
                  {b.headers.length > 0 && (
                    <thead className="bg-surface-muted text-ink">
                      <tr>
                        {b.headers.map((h, i) => (
                          <th key={i} className="px-3 py-2 font-bold">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                  )}
                  <tbody>
                    {b.rows.map((r, i) => (
                      <tr key={i} className="border-t border-line">
                        {r.map((c, j) => (
                          <td key={j} className="px-3 py-2 align-top text-ink-secondary">
                            <Inline text={c} />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          case "faq":
            return (
              <details key={b.id} className="group rounded-md border border-line bg-surface-card">
                <summary className="flex cursor-pointer list-none items-start justify-between gap-3 px-3.5 py-3 text-sm font-bold text-ink">
                  <span>
                    <Inline text={b.question} />
                  </span>
                  <ChevronDown className="mt-0.5 size-4 shrink-0 text-ink-secondary transition-transform group-open:rotate-180" />
                </summary>
                {b.answer && <RichText text={b.answer} className="px-3.5 pb-3 text-[13px]" />}
              </details>
            );
          default:
            return null;
        }
      })}
    </div>
  );
}

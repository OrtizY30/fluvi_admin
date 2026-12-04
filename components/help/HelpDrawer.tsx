"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  CircleHelp,
  ExternalLink,
  Lightbulb,
  Loader2,
  MessageCircle,
  Search,
  ThumbsDown,
  ThumbsUp,
} from "lucide-react";
import { SideDrawer } from "@/components/ui/fluvi";
import { NAV_SECTIONS } from "@/components/admin/nav-config";
import { supportWhatsappLink } from "@/src/config/site";
import {
  type HelpArticle,
  type HelpCard,
  fetchArticle,
  fetchContext,
  fetchPopular,
  markRead,
  publicArticleUrl,
  readSlugs,
  searchHelp,
  sendFeedback,
  useHelpPanel,
} from "@/src/lib/help";
import { HelpBlocks } from "./HelpBlocks";

/** Nombre de la pantalla actual según el menú lateral (la ruta más larga que coincida). */
const screenName = (pathname: string) => {
  const leaves = NAV_SECTIONS.flatMap((s) =>
    s.entries.flatMap((e) => (e.type === "link" ? [{ label: e.label, href: e.href }] : e.children))
  );
  const match = leaves
    .filter((l) => pathname === l.href || pathname.startsWith(`${l.href}/`))
    .sort((a, b) => b.href.length - a.href.length)[0];
  return match?.label ?? "Panel";
};

/** "¿Qué es una variante?" → "Variante" (para los chips de conceptos). */
const conceptLabel = (title: string) => {
  const t = title
    .replace(/^¿\s*Qué\s+(es|son|significa)\s+(un|una|el|la|los|las)?\s*/i, "")
    .replace(/\?.*$/, "")
    .trim();
  return t ? t.charAt(0).toUpperCase() + t.slice(1) : title;
};

function SectionTitle({ children }: { children: React.ReactNode }) {
  return <p className="mb-2 text-xs font-extrabold uppercase tracking-wider text-ink-secondary">{children}</p>;
}

function ArticleRow({ a, read, onOpen }: { a: HelpCard; read: boolean; onOpen: () => void }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="flex w-full cursor-pointer items-center gap-3 rounded-md border border-line bg-surface-card px-3.5 py-3 text-left transition-colors hover:border-brand-primary/40 hover:bg-brand-soft/40"
    >
      <span className="flex size-8 shrink-0 items-center justify-center rounded-sm bg-brand-soft text-brand-primary">
        {read ? <CheckCircle2 className="size-4" /> : <BookOpen className="size-4" />}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[13px] font-bold leading-snug text-ink">{a.title}</span>
        <span className="block text-xs text-ink-secondary">
          {read ? "Leída · " : ""}
          {a.minutes} min
        </span>
      </span>
      <ChevronRight className="size-4 shrink-0 text-ink-disabled" />
    </button>
  );
}

function SupportCard() {
  return (
    <div className="rounded-md bg-surface-muted p-4">
      <p className="text-sm font-bold text-ink">¿Sigues con dudas?</p>
      <p className="mt-1 text-xs text-ink-secondary">Te respondemos por WhatsApp, normalmente en minutos.</p>
      <a
        href={supportWhatsappLink("Hola, necesito ayuda con mi panel de Fluvi")}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-3 inline-flex h-9 items-center gap-2 rounded-md bg-brand-primary px-4 text-[13px] font-bold text-white hover:bg-brand-hover"
      >
        <MessageCircle className="size-4" /> Hablar con soporte
      </a>
    </div>
  );
}

function Feedback({ slug }: { slug: string }) {
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const vote = async (helpful: boolean) => {
    setState("sending");
    try {
      await sendFeedback(slug, helpful);
    } catch {
      /* si falla, igual se agradece: no es crítico */
    }
    setState("done");
  };
  if (state === "done") {
    return <p className="rounded-md bg-success-soft px-4 py-3 text-sm font-bold text-success">¡Gracias por tu opinión!</p>;
  }
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-line bg-surface-card px-4 py-3">
      <p className="text-sm font-bold text-ink">¿Te sirvió?</p>
      <div className="flex gap-2">
        {[
          { helpful: true, label: "Sí", icon: <ThumbsUp className="size-4" /> },
          { helpful: false, label: "No", icon: <ThumbsDown className="size-4" /> },
        ].map((o) => (
          <button
            key={o.label}
            type="button"
            disabled={state === "sending"}
            onClick={() => vote(o.helpful)}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-md border border-line-strong bg-surface-card px-3 text-[13px] font-bold text-ink hover:bg-surface-muted disabled:opacity-50"
          >
            {o.icon} {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function ArticleView({ slug, onOpen, onClose }: { slug: string; onOpen: (slug: string) => void; onClose: () => void }) {
  const [article, setArticle] = useState<HelpArticle | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let alive = true;
    setArticle(null);
    setError(false);
    fetchArticle(slug)
      .then((a) => {
        if (!alive) return;
        setArticle(a);
        markRead(slug);
      })
      .catch(() => alive && setError(true));
    return () => {
      alive = false;
    };
  }, [slug]);

  if (error) {
    return <p className="rounded-md bg-danger-soft px-4 py-3 text-sm font-semibold text-danger">No pudimos abrir esta guía. Intenta de nuevo.</p>;
  }
  if (!article) {
    return (
      <div className="flex items-center gap-2 py-10 text-sm text-ink-secondary">
        <Loader2 className="size-4 animate-spin" /> Cargando guía…
      </div>
    );
  }

  return (
    <article className="flex flex-col gap-5">
      <header>
        <p className="mb-1 text-xs font-bold text-brand-primary">
          {article.category.name} · {article.type === "CONCEPT" ? "Concepto" : "Guía"} · {article.minutes} min
        </p>
        <h3 className="text-xl font-extrabold leading-tight text-ink">{article.title}</h3>
        {article.summary && <p className="mt-2 text-sm leading-relaxed text-ink-secondary">{article.summary}</p>}
      </header>

      <HelpBlocks blocks={article.blocks} onNavigate={onClose} />

      <Feedback slug={article.slug} />

      {article.related.length > 0 && (
        <div>
          <SectionTitle>Te puede servir</SectionTitle>
          <div className="flex flex-col gap-2">
            {article.related.map((r) => (
              <ArticleRow key={r.slug} a={r} read={false} onOpen={() => onOpen(r.slug)} />
            ))}
          </div>
        </div>
      )}

      <a
        href={publicArticleUrl(article)}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-primary hover:text-brand-hover"
      >
        Ver en el Centro de ayuda <ExternalLink className="size-4" />
      </a>
    </article>
  );
}

/** Panel «Ayuda» del admin: guías de la pantalla actual, búsqueda y lectura del artículo. */
export default function HelpDrawer() {
  const pathname = usePathname();
  const { open, slug, setSlug, close } = useHelpPanel();
  const [items, setItems] = useState<HelpCard[] | null>(null);
  const [popular, setPopular] = useState<HelpCard[]>([]);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<HelpCard[] | null>(null);
  const [searching, setSearching] = useState(false);
  const [failed, setFailed] = useState(false);
  const [read, setRead] = useState<Set<string>>(new Set());

  const screen = useMemo(() => screenName(pathname), [pathname]);

  // Guías de la pantalla: se piden al abrir (con caché por ruta).
  useEffect(() => {
    if (!open) return;
    setRead(readSlugs());
    let alive = true;
    setFailed(false);
    fetchContext(pathname)
      .then((list) => {
        if (!alive) return;
        setItems(list);
        if (list.length === 0) fetchPopular().then((p) => alive && setPopular(p)).catch(() => undefined);
      })
      .catch(() => alive && (setItems([]), setFailed(true)));
    return () => {
      alive = false;
    };
  }, [open, pathname]);

  // Búsqueda con espera corta mientras escribe.
  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) {
      setResults(null);
      return;
    }
    setSearching(true);
    const t = setTimeout(() => {
      searchHelp(q)
        .then((r) => setResults(r.items))
        .catch(() => setResults([]))
        .finally(() => setSearching(false));
    }, 350);
    return () => clearTimeout(t);
  }, [query]);

  const guides = (items ?? []).filter((a) => a.type === "GUIDE");
  const concepts = (items ?? []).filter((a) => a.type === "CONCEPT");

  return (
    <SideDrawer
      open={open}
      onClose={close}
      width={460}
      title={
        slug ? (
          <button
            type="button"
            onClick={() => setSlug(null)}
            className="inline-flex cursor-pointer items-center gap-2 text-base font-extrabold text-ink hover:text-brand-primary"
          >
            <ArrowLeft className="size-5" /> Volver
          </button>
        ) : (
          <span className="inline-flex items-center gap-2">
            <CircleHelp className="size-5 text-brand-primary" /> Ayuda · {screen}
          </span>
        )
      }
    >
      {slug ? (
        <ArticleView slug={slug} onOpen={setSlug} onClose={close} />
      ) : (
        <div className="flex flex-col gap-6">
          <label className="flex h-11 items-center gap-2 rounded-sm border border-line-strong bg-surface-card px-3 shadow-soft focus-within:border-brand-primary focus-within:shadow-focus">
            <Search className="size-4 shrink-0 text-ink-disabled" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Busca en el Centro de ayuda…"
              aria-label="Buscar en el Centro de ayuda"
              className="h-full min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-ink-disabled"
            />
            {searching && <Loader2 className="size-4 animate-spin text-ink-disabled" />}
          </label>

          {results !== null ? (
            <div>
              <SectionTitle>
                {results.length ? `${results.length} resultado${results.length === 1 ? "" : "s"}` : "Sin resultados"}
              </SectionTitle>
              {results.length ? (
                <div className="flex flex-col gap-2">
                  {results.slice(0, 15).map((a) => (
                    <ArticleRow key={a.slug} a={a} read={read.has(a.slug)} onOpen={() => setSlug(a.slug)} />
                  ))}
                </div>
              ) : (
                <p className="text-sm text-ink-secondary">No encontramos guías para «{query.trim()}». Prueba con otra palabra o escríbenos.</p>
              )}
            </div>
          ) : items === null ? (
            <div className="flex items-center gap-2 py-6 text-sm text-ink-secondary">
              <Loader2 className="size-4 animate-spin" /> Cargando guías…
            </div>
          ) : (
            <>
              {failed && (
                <p className="rounded-md bg-warning-soft px-4 py-3 text-sm font-semibold text-warning">
                  No pudimos cargar las guías ahora. Intenta de nuevo en un momento.
                </p>
              )}
              {guides.length > 0 && (
                <div>
                  <SectionTitle>Guías de esta pantalla</SectionTitle>
                  <div className="flex flex-col gap-2">
                    {guides.map((a) => (
                      <ArticleRow key={a.slug} a={a} read={read.has(a.slug)} onOpen={() => setSlug(a.slug)} />
                    ))}
                  </div>
                </div>
              )}
              {concepts.length > 0 && (
                <div>
                  <SectionTitle>Conceptos</SectionTitle>
                  <div className="flex flex-wrap gap-2">
                    {concepts.map((a) => (
                      <button
                        key={a.slug}
                        type="button"
                        onClick={() => setSlug(a.slug)}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-line-strong bg-surface-card px-3 py-1.5 text-xs font-bold text-ink hover:border-brand-primary hover:text-brand-primary"
                      >
                        <Lightbulb className="size-3.5" /> {conceptLabel(a.title)}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {!failed && items.length === 0 && popular.length > 0 && (
                <div>
                  <SectionTitle>Guías populares</SectionTitle>
                  <div className="flex flex-col gap-2">
                    {popular.map((a) => (
                      <ArticleRow key={a.slug} a={a} read={read.has(a.slug)} onOpen={() => setSlug(a.slug)} />
                    ))}
                  </div>
                </div>
              )}
            </>
          )}

          <SupportCard />
        </div>
      )}
    </SideDrawer>
  );
}

import { create } from "zustand";
import { API_URL, HELP_CENTER_URL } from "@/src/config/site";

// Centro de ayuda dentro del admin: tipos del API público y estado del panel «Ayuda».
// El contenido se escribe en Fluvi Central y se lee de /api/public/help (solo lo publicado).

export type HelpMarker = { n: number; x: number; y: number; label: string };

export type HelpBlock =
  | { id: string; type: "heading"; text: string }
  | { id: string; type: "text"; text: string }
  | { id: string; type: "prerequisites"; items: string[] }
  | { id: string; type: "step"; title: string; text: string }
  | { id: string; type: "screenshot"; url: string; alt: string; caption: string; markers: HelpMarker[] }
  | { id: string; type: "tip"; title: string; text: string }
  | { id: string; type: "warning"; title: string; text: string }
  | { id: string; type: "callout"; title: string; text: string }
  | { id: string; type: "video"; url: string; caption: string }
  | { id: string; type: "screen"; label: string; path: string }
  | { id: string; type: "table"; headers: string[]; rows: string[][] }
  | { id: string; type: "faq"; question: string; answer: string };

export type HelpCard = {
  slug: string;
  title: string;
  summary: string;
  type: "GUIDE" | "CONCEPT";
  level: "BASIC" | "INTERMEDIATE" | "ADVANCED";
  minutes: number;
  updatedAt: string | null;
  category: { slug: string; name: string };
  appPath: string;
};

export type HelpArticle = HelpCard & {
  blocks: HelpBlock[];
  related: HelpCard[];
};

const getJson = async <T>(path: string, init?: RequestInit): Promise<T> => {
  const res = await fetch(`${API_URL}/public/help${path}`, { ...init, signal: AbortSignal.timeout(8000) });
  if (!res.ok) throw new Error(`help ${res.status}`);
  return (await res.json()) as T;
};

// Caché en memoria mientras dura la sesión del panel (se pide solo al abrir «Ayuda»).
const contextCache = new Map<string, HelpCard[]>();
const articleCache = new Map<string, HelpArticle>();
let popularCache: HelpCard[] | null = null;

export const fetchContext = async (path: string) => {
  const hit = contextCache.get(path);
  if (hit) return hit;
  const data = await getJson<{ items: HelpCard[] }>(`/context?path=${encodeURIComponent(path)}`);
  contextCache.set(path, data.items);
  return data.items;
};

export const fetchPopular = async () => {
  if (popularCache) return popularCache;
  const data = await getJson<{ popular: HelpCard[] }>("");
  popularCache = data.popular;
  return popularCache;
};

export const searchHelp = (q: string) =>
  getJson<{ total: number; items: HelpCard[] }>(`/search?source=admin&q=${encodeURIComponent(q)}`);

export const fetchArticle = async (slug: string) => {
  const hit = articleCache.get(slug);
  if (hit) return hit;
  const data = await getJson<HelpArticle>(`/articles/${encodeURIComponent(slug)}`);
  articleCache.set(slug, data);
  return data;
};

export const sendFeedback = (slug: string, helpful: boolean) =>
  getJson<{ ok: boolean }>(`/articles/${encodeURIComponent(slug)}/feedback`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ helpful }),
  });

export const publicArticleUrl = (a: Pick<HelpCard, "slug" | "category">) =>
  `${HELP_CENTER_URL}/${a.category.slug}/${a.slug}`;

// ─── Artículos leídos (solo en este navegador) ─────────────────────────────
const READ_KEY = "fluvi:ayuda-leidas";

export const readSlugs = (): Set<string> => {
  try {
    return new Set(JSON.parse(localStorage.getItem(READ_KEY) ?? "[]") as string[]);
  } catch {
    return new Set();
  }
};

export const markRead = (slug: string) => {
  try {
    const set = readSlugs();
    set.add(slug);
    localStorage.setItem(READ_KEY, JSON.stringify([...set].slice(-200)));
  } catch {
    /* sin almacenamiento: no se marca como leída */
  }
};

// ─── Estado del panel ──────────────────────────────────────────────────────
type HelpPanelState = {
  open: boolean;
  /** Artículo abierto dentro del panel (null = lista de la pantalla). */
  slug: string | null;
  openHelp: (slug?: string | null) => void;
  setSlug: (slug: string | null) => void;
  close: () => void;
};

export const useHelpPanel = create<HelpPanelState>((set) => ({
  open: false,
  slug: null,
  openHelp: (slug = null) => set({ open: true, slug }),
  setSlug: (slug) => set({ slug }),
  close: () => set({ open: false }),
}));

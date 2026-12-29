"use client";

import { useMemo, useState } from "react";
import { ChevronLeft, Minus, Plus, Search, Trash2 } from "lucide-react";
import { Button, FilterChips, SideDrawer, TextAreaField, TextField, cn } from "@/components/ui/fluvi";
import type { Category, Product } from "@/src/schemas";
import { money, type DiningTable, type OrderLine } from "./types";

export type DraftLine = OrderLine & { key: string; name: string; detail: string; unitPrice: number };
export type OrderDraft = { lines: DraftLine[]; notes: string; guests: number; requestKey: string };

export const emptyDraft = (guests: number): OrderDraft => ({
  lines: [],
  notes: "",
  guests,
  requestKey: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`,
});

/** Misma cuenta que el backend (services/orders.ts), que es quien fija el precio final. */
const unitPriceOf = (product: Product, variantPrice: number | null, extras: number) => {
  const base = variantPrice ?? product.price;
  return (product.discount > 0 && product.discount < base ? product.discount : base) + extras;
};

const variantsOf = (p: Product) => p.variantGroup?.variants ?? [];
const groupsOf = (p: Product) => p.modifiers.map((m) => m.modifierGroup).filter((g) => g.modifiers.length > 0);
const plain = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

function Stepper({ value, min, max = 99, onChange, label }: { value: number; min: number; max?: number; onChange: (n: number) => void; label: string }) {
  const btn =
    "flex size-10 cursor-pointer items-center justify-center rounded-full bg-surface-muted text-ink active:bg-line disabled:cursor-not-allowed disabled:opacity-40";
  return (
    <div className="flex shrink-0 items-center gap-1" role="group" aria-label={label}>
      <button type="button" className={btn} disabled={value <= min} onClick={() => onChange(value - 1)} aria-label="Quitar uno">
        <Minus className="size-4" />
      </button>
      <span className="w-7 text-center text-base font-extrabold tabular-nums text-ink">{value}</span>
      <button type="button" className={btn} disabled={value >= max} onClick={() => onChange(value + 1)} aria-label="Agregar uno">
        <Plus className="size-4" />
      </button>
    </div>
  );
}

/** Toma del pedido de una mesa: productos → opciones → resumen. */
export default function OrderTaker({
  table,
  categories,
  draft,
  sending,
  firstOrder,
  onChange,
  onClose,
  onSubmit,
}: {
  table: DiningTable;
  categories: Category[];
  draft: OrderDraft;
  sending: boolean;
  firstOrder: boolean;
  onChange: (draft: OrderDraft) => void;
  onClose: () => void;
  onSubmit: () => void;
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [product, setProduct] = useState<Product | null>(null);
  const [reviewing, setReviewing] = useState(false);

  const sections = useMemo(() => {
    const wanted = plain(query.trim());
    return categories
      .filter((c) => wanted || category === "all" || String(c.id) === category)
      .map((c) => ({
        ...c,
        products: c.products.filter((p) => p.isAvailable && (!wanted || plain(p.name).includes(wanted))),
      }))
      .filter((c) => c.products.length > 0);
  }, [categories, category, query]);

  const count = draft.lines.reduce((sum, l) => sum + l.quantity, 0);
  const total = draft.lines.reduce((sum, l) => sum + l.quantity * l.unitPrice, 0);

  const addLine = (line: Omit<DraftLine, "key">) => {
    const key = [line.productId, line.variantId, [...line.modifiers].sort((a, b) => a - b).join("-"), line.notes].join("|");
    const same = draft.lines.find((l) => l.key === key);
    onChange({
      ...draft,
      lines: same
        ? draft.lines.map((l) => (l === same ? { ...l, quantity: Math.min(99, l.quantity + line.quantity) } : l))
        : [...draft.lines, { ...line, key }],
    });
  };

  const setQuantity = (key: string, quantity: number) => {
    const lines =
      quantity < 1 ? draft.lines.filter((l) => l.key !== key) : draft.lines.map((l) => (l.key === key ? { ...l, quantity } : l));
    onChange({ ...draft, lines });
    if (lines.length === 0) setReviewing(false);
  };

  const pick = (p: Product) => {
    if (variantsOf(p).length || groupsOf(p).length) {
      setProduct(p);
      return;
    }
    addLine({ productId: p.id, variantId: null, modifiers: [], quantity: 1, notes: null, name: p.name, detail: "", unitPrice: unitPriceOf(p, null, 0) });
  };

  if (product) {
    return (
      <ProductOptions
        product={product}
        onBack={() => setProduct(null)}
        onAdd={(line) => {
          addLine(line);
          setProduct(null);
        }}
      />
    );
  }

  if (reviewing) {
    return (
      <SideDrawer
        open
        onClose={onClose}
        title={`Pedido de ${table.name}`}
        headerActions={<BackButton onClick={() => setReviewing(false)} label="Seguir agregando" />}
        footer={
          <Button size="lg" fullWidth loading={sending} onClick={onSubmit}>
            Tomar pedido · {money(total)}
          </Button>
        }
      >
        <div className="flex flex-col gap-4">
          <ul className="flex flex-col divide-y divide-line rounded-lg border border-line bg-surface-card px-3">
            {draft.lines.map((l) => (
              <li key={l.key} className="flex items-center gap-2 py-2.5">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-ink">{l.name}</p>
                  {l.detail && <p className="text-xs text-ink-secondary">{l.detail}</p>}
                  {l.notes && <p className="text-xs font-semibold text-warning">Nota: {l.notes}</p>}
                  <p className="text-xs font-semibold text-ink-secondary">{money(l.unitPrice * l.quantity)}</p>
                </div>
                <Stepper value={l.quantity} min={1} onChange={(n) => setQuantity(l.key, n)} label={`Cantidad de ${l.name}`} />
                <button
                  type="button"
                  onClick={() => setQuantity(l.key, 0)}
                  aria-label={`Quitar ${l.name}`}
                  className="flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full text-ink-secondary active:bg-surface-muted"
                >
                  <Trash2 className="size-4" />
                </button>
              </li>
            ))}
          </ul>
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-bold text-ink">{firstOrder ? "Personas en la mesa" : "Personas que se suman"}</p>
              <p className="text-xs text-ink-secondary">{table.seats} puestos</p>
            </div>
            <Stepper value={draft.guests} min={0} max={50} onChange={(guests) => onChange({ ...draft, guests })} label="Personas" />
          </div>
          <TextAreaField
            label="Nota para la cocina (opcional)"
            rows={2}
            maxLength={500}
            value={draft.notes}
            onChange={(e) => onChange({ ...draft, notes: e.target.value })}
          />
        </div>
      </SideDrawer>
    );
  }

  return (
    <SideDrawer
      open
      onClose={onClose}
      title={table.name}
      subtitle="Toca un producto para agregarlo"
      footer={
        <Button size="lg" fullWidth disabled={count === 0} onClick={() => setReviewing(true)}>
          {count === 0 ? "Agrega productos" : `Ver pedido (${count}) · ${money(total)}`}
        </Button>
      }
    >
      <div className="flex flex-col gap-3">
        <TextField
          type="search"
          placeholder="Buscar producto…"
          aria-label="Buscar producto"
          icon={<Search className="size-4" />}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {!query && (
          <FilterChips
            value={category}
            onChange={setCategory}
            items={[
              { key: "all", label: "Todo" },
              ...categories
                .filter((c) => c.products.some((p) => p.isAvailable))
                .map((c) => ({ key: String(c.id), label: c.name })),
            ]}
          />
        )}
        {sections.length === 0 && (
          <p className="py-10 text-center text-sm text-ink-secondary">
            {query ? `No hay productos con “${query}”` : "No hay productos disponibles en tu menú"}
          </p>
        )}
        {sections.map((c) => (
          <section key={c.id}>
            <h3 className="pb-1 pt-2 text-[13px] font-extrabold text-ink-secondary">{c.name}</h3>
            <ul className="divide-y divide-line">
              {c.products.map((p) => {
                const inOrder = draft.lines.filter((l) => l.productId === p.id).reduce((sum, l) => sum + l.quantity, 0);
                const variants = variantsOf(p);
                const from = variants.length ? Math.min(...variants.map((v) => unitPriceOf(p, v.price, 0))) : unitPriceOf(p, null, 0);
                return (
                  <li key={p.id}>
                    <button
                      type="button"
                      onClick={() => pick(p)}
                      className="flex min-h-13 w-full cursor-pointer items-center gap-3 py-2 text-left active:bg-surface-muted"
                    >
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-bold text-ink">{p.name}</span>
                        <span className="block text-xs text-ink-secondary">
                          {variants.length > 0 && "Desde "}
                          {money(from)}
                        </span>
                      </span>
                      <span
                        className={cn(
                          "flex size-9 shrink-0 items-center justify-center rounded-full text-sm font-extrabold",
                          inOrder ? "bg-brand-primary text-white" : "bg-surface-muted text-ink",
                        )}
                      >
                        {inOrder || <Plus className="size-4" aria-hidden="true" />}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </SideDrawer>
  );
}

function BackButton({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex h-11 cursor-pointer items-center gap-1 rounded-full bg-surface-muted pl-2 pr-3.5 text-[13px] font-bold text-ink md:h-9"
    >
      <ChevronLeft className="size-4" aria-hidden="true" />
      {label}
    </button>
  );
}

/** Variante, adicionales, nota y cantidad de un producto. */
function ProductOptions({
  product,
  onBack,
  onAdd,
}: {
  product: Product;
  onBack: () => void;
  onAdd: (line: Omit<DraftLine, "key">) => void;
}) {
  const variants = variantsOf(product);
  const groups = groupsOf(product);
  const [variantId, setVariantId] = useState<number | null>(variants.length === 1 ? variants[0].id : null);
  const [chosen, setChosen] = useState<number[]>([]);
  const [notes, setNotes] = useState("");
  const [quantity, setQuantity] = useState(1);

  const variant = variants.find((v) => v.id === variantId) ?? null;
  const all = groups.flatMap((g) => g.modifiers);
  const extras = all.filter((m) => chosen.includes(m.id));
  const unitPrice = unitPriceOf(product, variant?.price ?? null, extras.reduce((sum, m) => sum + (m.price ?? 0), 0));
  const missing =
    variants.length > 0 && !variant
      ? product.variantGroup?.title || "una opción"
      : groups.find((g) => g.required && !g.modifiers.some((m) => chosen.includes(m.id)))?.name;

  const toggle = (group: (typeof groups)[number], id: number) => {
    const max = group.maxSelections > 0 ? group.maxSelections : Infinity;
    setChosen((prev) => {
      if (prev.includes(id)) return prev.filter((m) => m !== id);
      const inGroup = prev.filter((m) => group.modifiers.some((g) => g.id === m));
      if (max === 1) return [...prev.filter((m) => !inGroup.includes(m)), id];
      return inGroup.length >= max ? prev : [...prev, id];
    });
  };

  return (
    <SideDrawer
      open
      onClose={onBack}
      title={product.name}
      footer={
        <>
          <Stepper value={quantity} min={1} onChange={setQuantity} label="Cantidad" />
          <Button
            size="lg"
            className="flex-1"
            disabled={Boolean(missing)}
            onClick={() =>
              onAdd({
                productId: product.id,
                variantId,
                modifiers: extras.map((m) => m.id),
                quantity,
                notes: notes.trim() || null,
                name: product.name,
                detail: [variant?.name, ...extras.map((m) => `+ ${m.name}`)].filter(Boolean).join(" · "),
                unitPrice,
              })
            }
          >
            {missing ? `Elige ${missing}` : `Agregar · ${money(unitPrice * quantity)}`}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-5">
        {variants.length > 0 && (
          <OptionList
            title={product.variantGroup?.title || "Opciones"}
            hint="Obligatorio"
            options={variants.map((v) => ({ id: v.id, name: v.name, price: money(unitPriceOf(product, v.price, 0)) }))}
            selected={variantId === null ? [] : [variantId]}
            onToggle={setVariantId}
            single
          />
        )}
        {groups.map((g) => {
          const max = g.maxSelections > 0 ? g.maxSelections : Infinity;
          const picked = g.modifiers.filter((m) => chosen.includes(m.id)).length;
          return (
            <OptionList
              key={g.id}
              title={g.name}
              hint={[g.required && "Obligatorio", Number.isFinite(max) && `${picked} de ${max}`].filter(Boolean).join(" · ")}
              options={g.modifiers.map((m) => ({ id: m.id, name: m.name, price: m.price ? `+ ${money(m.price)}` : "" }))}
              selected={chosen}
              full={max > 1 && picked >= max}
              onToggle={(id) => toggle(g, id)}
              single={max === 1}
            />
          );
        })}
        <TextField
          label="Nota (opcional)"
          placeholder="Sin cebolla, término medio…"
          maxLength={200}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
      </div>
    </SideDrawer>
  );
}

function OptionList({
  title,
  hint,
  options,
  selected,
  single,
  full,
  onToggle,
}: {
  title: string;
  hint: string;
  options: { id: number; name: string; price: string }[];
  selected: number[];
  single: boolean;
  full?: boolean;
  onToggle: (id: number) => void;
}) {
  return (
    <fieldset>
      <legend className="flex w-full items-baseline justify-between gap-2 pb-1 text-sm font-extrabold text-ink">
        {title}
        {hint && <span className="text-xs font-semibold text-ink-secondary">{hint}</span>}
      </legend>
      <div className="divide-y divide-line">
        {options.map((o) => {
          const on = selected.includes(o.id);
          return (
            <button
              key={o.id}
              type="button"
              role={single ? "radio" : "checkbox"}
              aria-checked={on}
              disabled={full && !on}
              onClick={() => onToggle(o.id)}
              className="flex min-h-12 w-full cursor-pointer items-center gap-3 py-2 text-left text-sm text-ink disabled:cursor-not-allowed disabled:opacity-45"
            >
              <span
                className={cn(
                  "flex size-5 shrink-0 items-center justify-center border-2",
                  single ? "rounded-full" : "rounded-xs",
                  on ? "border-brand-primary bg-brand-primary" : "border-line-strong",
                )}
              >
                {on && <span className={cn("size-2 bg-white", single ? "rounded-full" : "rounded-[2px]")} />}
              </span>
              <span className="min-w-0 flex-1 font-semibold">{o.name}</span>
              <span className="shrink-0 text-ink-secondary">{o.price}</span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

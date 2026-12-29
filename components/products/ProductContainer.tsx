"use client";

import { useMemo, useState } from "react";
import { ExternalLink, GripVertical, Search } from "lucide-react";
import { Category } from "@/src/schemas";
import { useCategoriesStore } from "@/store/useCategoriesStore";
import CategoryList from "../categories/CategoryList";
import BtnNewCategory from "../categories/BtnNewCategory";
import type { CategoryStats } from "../categories/SortableCategory";
import BtnNewProduct from "./BtnNewProduct";
import SettingMenu from "./SettingMenu";
import ContainerPhone, { useMenuUrl } from "../ui/ContainerPhone";
import {
  Badge,
  FilterChips,
  PageContainer,
  PageHeader,
  TextField,
} from "@/components/ui/fluvi";
import { isProductStockEmpty } from "./menuStyles";

type Filter = "all" | "available" | "soldout" | "hidden";

const normalize = (value: string) =>
  value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");

export default function ProductContainer({ categories }: { categories: Category[] }) {
  // El store se actualiza al instante con los toggles/ediciones (UI optimista);
  // las props llegan del servidor tras cada revalidatePath.
  const storeCategories = useCategoriesStore((state) => state.categories);
  const live = storeCategories ?? categories;
  const { url: menuUrl, ready: menuReady } = useMenuUrl();

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("all");

  const { counts, stats } = useMemo(() => {
    const c = { all: 0, available: 0, soldout: 0, hidden: 0 };
    const s: Record<number, CategoryStats> = {};
    for (const category of live) {
      let hidden = 0;
      for (const product of category.products) {
        const soldOut = isProductStockEmpty(product);
        c.all += 1;
        if (!product.isAvailable) {
          c.hidden += 1;
          hidden += 1;
        }
        if (soldOut) c.soldout += 1;
        if (product.isAvailable && !soldOut) c.available += 1;
      }
      s[category.id] = { total: category.products.length, hidden };
    }
    return { counts: c, stats: s };
  }, [live]);

  const query = normalize(search.trim());
  const filtering = filter !== "all" || query.length > 0;

  // Filtrado 100% en cliente sobre los datos ya cargados (sin tocar la API).
  const visibleCategories = useMemo(() => {
    if (!filtering) return categories;
    return live
      .map((category) => {
        const categoryMatches = query.length > 0 && normalize(category.name).includes(query);
        const products = category.products.filter((product) => {
          const soldOut = isProductStockEmpty(product);
          const statusOk =
            filter === "all" ||
            (filter === "available" && product.isAvailable && !soldOut) ||
            (filter === "soldout" && soldOut) ||
            (filter === "hidden" && !product.isAvailable);
          if (!statusOk) return false;
          if (!query || categoryMatches) return true;
          return (
            normalize(product.name).includes(query) ||
            normalize(product.description ?? "").includes(query)
          );
        });
        return { ...category, products };
      })
      .filter((category) => category.products.length > 0);
  }, [filtering, categories, live, filter, query]);

  const totalProducts = counts.all;
  const categoryCount = live.length;
  const firstCategory = live[0];

  return (
    <PageContainer>
      <PageHeader
        breadcrumb={{ label: "Menú" }}
        title="Productos y categorías"
        subtitle={
          <>
            {totalProducts} {totalProducts === 1 ? "producto" : "productos"} en {categoryCount}{" "}
            {categoryCount === 1 ? "categoría" : "categorías"} · los cambios se ven al instante en tu menú
          </>
        }
        actions={
          <>
            {menuReady && (
              <a
                href={menuUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-md border border-line-strong bg-surface-card px-4 text-sm font-bold text-ink transition-colors hover:bg-surface-muted focus-visible:shadow-focus focus-visible:outline-none"
              >
                <ExternalLink className="size-4" strokeWidth={2} />
                Ver mi menú
              </a>
            )}
            <SettingMenu />
            <BtnNewCategory variant="secondary" />
            <BtnNewProduct variant="primary" category={firstCategory} />
          </>
        }
      />

      {/* Barra: buscador + filtros */}
      {categoryCount > 0 && (
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <TextField
            type="search"
            aria-label="Buscar productos"
            placeholder="Buscar producto o categoría"
            icon={<Search className="size-4" strokeWidth={2} />}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="lg:max-w-xs"
          />
          <FilterChips
            value={filter}
            onChange={(key) => setFilter(key as Filter)}
            items={[
              { key: "all", label: "Todos", count: counts.all },
              { key: "available", label: "Disponibles", count: counts.available },
              { key: "soldout", label: "Agotados", count: counts.soldout },
              { key: "hidden", label: "Ocultos", count: counts.hidden },
            ]}
          />
          <p className="hidden items-center gap-1.5 text-xs font-semibold text-ink-secondary md:flex lg:ml-auto">
            <GripVertical className="size-4" strokeWidth={2} />
            {filtering ? "Quita los filtros para ordenar" : "Arrastra para ordenar"}
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="flex min-w-0 flex-col gap-3">
          {filtering && visibleCategories.length === 0 ? (
            <div className="rounded-lg border border-line bg-surface-card px-4 md:px-6 py-7 md:py-12 text-center">
              <p className="text-base font-bold text-ink">No encontramos productos con ese filtro</p>
              <p className="mt-1 text-sm text-ink-secondary">
                Prueba con otra búsqueda o vuelve a &quot;Todos&quot;.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setFilter("all");
                }}
                className="mt-4 cursor-pointer text-sm font-bold text-brand-primary hover:underline"
              >
                Quitar filtros
              </button>
            </div>
          ) : (
            <CategoryList categories={visibleCategories} stats={stats} dragDisabled={filtering} />
          )}

          {categoryCount > 0 && !filtering && <BtnNewCategory variant="dashed" />}
        </div>

        {/* Vista previa del menú (solo pantallas grandes) */}
        <aside className="sticky top-0 hidden xl:block">
          <div className="rounded-lg border border-line bg-surface-card p-5">
            <div className="mb-4 flex items-center justify-between gap-2">
              <h3 className="text-base font-bold text-ink">Vista previa del menú</h3>
              <Badge tone="success">En vivo</Badge>
            </div>
            <ContainerPhone />
          </div>
        </aside>
      </div>
    </PageContainer>
  );
}

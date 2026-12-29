"use client";

import { Ingredient } from "@/src/schemas";
import { Menu } from "@mui/material";
import {
  Plus,
  History,
  Package,
  Search,
  Pencil,
  Trash2,
  AlertTriangle,
  MoreHorizontal,
  PackagePlus,
  PackageMinus,
  Upload,
} from "lucide-react";
import { useState, type MouseEvent, type ReactNode } from "react";
import AddStockModal from "./AddStockModal";
import WasteReportModal from "./WasteReportModal";
import IngredientForm from "./IngredientForm";
import BulkImportModal from "./BulkImportModal";
import MovementsHistoryModal from "./MovementsHistoryModal";
import DialogShell from "./DialogShell";
import { deleteIngredient } from "@/actions/inventory/ingredients-actions";
import { toast } from "@/src/lib/toast";
import { FluviToast } from "../ui/FluviToast";
import {
  Badge,
  Button,
  FilterChips,
  PageHeader,
  StatCard,
  TextField,
  cn,
} from "@/components/ui/fluvi";
import {
  STOCK_STATUS_META,
  daysUntil,
  formatExpiration,
  formatMoney,
  formatQty,
  getStockStatus,
  unitShort,
} from "./inventory-utils";

type IngredientListProps = {
  ingredients: Ingredient[];
};

type Filter = "ALL" | "LOW" | "EXPIRING" | "OUT";

const EXPIRING_DAYS = 3;

function MenuItemButton({
  icon,
  children,
  onClick,
  danger,
}: {
  icon: ReactNode;
  children: ReactNode;
  onClick: () => void;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      role="menuitem"
      onClick={onClick}
      className={cn(
        "flex w-full cursor-pointer items-center gap-2.5 rounded-sm px-3 py-2 text-left text-sm font-semibold transition-colors",
        danger ? "text-danger hover:bg-danger-soft" : "text-ink hover:bg-surface-muted",
      )}
    >
      {icon}
      {children}
    </button>
  );
}

export default function IngredientList({ ingredients }: IngredientListProps) {
  const [selectedIngredient, setSelectedIngredient] =
    useState<Ingredient | null>(null);
  const [ingredientToEdit, setIngredientToEdit] = useState<Ingredient | null>(
    null,
  );
  const [ingredientToDelete, setIngredientToDelete] =
    useState<Ingredient | null>(null);

  const [isStockModalOpen, setIsStockModalOpen] = useState(false);
  const [isWasteModalOpen, setIsWasteModalOpen] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isBulkOpen, setIsBulkOpen] = useState(false);
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [filter, setFilter] = useState<Filter>("ALL");

  // Menú de acciones por fila
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
  const [menuItem, setMenuItem] = useState<Ingredient | null>(null);

  const now = new Date();
  const isExpiring = (item: Ingredient) => {
    const d = daysUntil(item.expirationDate, now);
    return d !== null && d <= EXPIRING_DAYS;
  };

  // Indicadores calculados en cliente con los datos existentes
  const lowCount = ingredients.filter((i) => getStockStatus(i) === "low").length;
  const outCount = ingredients.filter((i) => getStockStatus(i) === "out").length;
  const expiringCount = ingredients.filter(isExpiring).length;
  const inventoryValue = ingredients.reduce(
    (acc, i) =>
      Number.isFinite(i.stock) && Number.isFinite(i.averageCost) && i.stock > 0
        ? acc + i.stock * i.averageCost
        : acc,
    0,
  );

  // Filtrado de insumos (búsqueda + chips)
  const normalized = searchTerm.toLowerCase();
  const filteredIngredients = ingredients.filter((item) => {
    const matches =
      item.name.toLowerCase().includes(normalized) ||
      item.id.toString().includes(searchTerm);
    if (!matches) return false;
    const status = getStockStatus(item);
    if (filter === "LOW") return status === "low";
    if (filter === "OUT") return status === "out";
    if (filter === "EXPIRING") return isExpiring(item);
    return true;
  });

  const openMenu = (e: MouseEvent<HTMLButtonElement>, item: Ingredient) => {
    setMenuAnchor(e.currentTarget);
    setMenuItem(item);
  };
  const closeMenu = () => setMenuAnchor(null);
  const runFromMenu = (fn: (item: Ingredient) => void) => () => {
    if (menuItem) fn(menuItem);
    closeMenu();
  };

  // Apertura de modal de stock
  const handleOpenStock = (item: Ingredient) => {
    setSelectedIngredient(item);
    setIsStockModalOpen(true);
  };

  const handleOpenWaste = (item: Ingredient) => {
    setSelectedIngredient(item);
    setIsWasteModalOpen(true);
  };

  const handleOpenHistory = (item: Ingredient) => {
    setSelectedIngredient(item);
    setIsHistoryModalOpen(true);
  };

  // Apertura de form para editar
  const handleEdit = (item: Ingredient) => {
    setIngredientToEdit(item);
    setIsFormOpen(true);
  };

  // Apertura de form para crear nuevo
  const handleCreate = () => {
    setIngredientToEdit(null);
    setIsFormOpen(true);
  };

  // Proceso de eliminación
  const handleDeleteConfirm = async () => {
    if (!ingredientToDelete) return;
    setIsDeleting(true);
    try {
      const res = await deleteIngredient(ingredientToDelete.id);
      if (res.success) {
        toast.success(
          <FluviToast type="success" msg="Insumo eliminado correctamente" />,
        );
        setIngredientToDelete(null);
      } else {
        toast.error(
          <FluviToast type="error" msg={res.error || "Error al eliminar"} />,
        );
      }
    } catch {
      toast.error(<FluviToast type="error" msg="Error de servidor" />);
    } finally {
      setIsDeleting(false);
    }
  };

  const headCell = "px-4 py-3 text-left text-[11px] font-bold uppercase tracking-wider text-ink-secondary";

  const emptyState = (
    <div className="flex flex-col items-center gap-3 text-center">
      <span className="flex size-12 items-center justify-center rounded-full bg-surface-muted text-ink-secondary">
        <Package className="size-6" />
      </span>
      <p className="font-bold text-ink">
        {searchTerm
          ? `No encontramos resultados para "${searchTerm}"`
          : filter !== "ALL"
            ? "Ningún insumo coincide con este filtro"
            : "Aún no tienes insumos registrados"}
      </p>
      {!searchTerm && filter === "ALL" && (
        <Button
          variant="secondary"
          size="sm"
          icon={<Plus className="size-4" />}
          onClick={handleCreate}
        >
          Registra tu primer insumo
        </Button>
      )}
    </div>
  );

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Control de insumos"
        breadcrumb={{ label: "Inventario" }}
        subtitle="Gestiona el stock y los costos de tu materia prima"
        actions={
          <>
            <Button
              variant="secondary"
              icon={<Upload className="size-4" />}
              onClick={() => setIsBulkOpen(true)}
            >
              Importar (JSON)
            </Button>
            <Button icon={<Plus className="size-4" />} onClick={handleCreate}>
              Nuevo insumo
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Insumos registrados" value={ingredients.length} />
        <StatCard
          label="Bajo stock"
          value={lowCount}
          tone={lowCount > 0 ? "warning" : "default"}
          footer="En o por debajo del mínimo"
        />
        <StatCard
          label="Agotados"
          value={outCount}
          tone={outCount > 0 ? "danger" : "default"}
          footer="Sin stock disponible"
        />
        <StatCard
          label="Valor del inventario"
          value={formatMoney(Math.round(inventoryValue))}
          footer="Stock × costo promedio"
        />
      </div>

      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <TextField
          aria-label="Buscar insumo"
          placeholder="Buscar insumo..."
          icon={<Search className="size-4" />}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="md:max-w-sm"
        />
        <FilterChips
          value={filter}
          onChange={(key) => setFilter(key as Filter)}
          items={[
            { key: "ALL", label: "Todos", count: ingredients.length },
            { key: "LOW", label: "Bajo stock", count: lowCount },
            { key: "EXPIRING", label: "Por vencer", count: expiringCount },
            { key: "OUT", label: "Agotados", count: outCount },
          ]}
        />
      </div>

      {/* Celular: una línea por insumo, sin desplazamiento lateral */}
      <ul className="divide-y divide-line border-y border-line md:hidden">
        {filteredIngredients.map((item) => {
          const meta = STOCK_STATUS_META[getStockStatus(item)];
          const days = daysUntil(item.expirationDate, now);
          const u = unitShort(item.unit);
          return (
            <li key={item.id} className="flex items-center gap-2 py-1.5">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-ink">{item.name}</p>
                <p className="text-xs text-ink-secondary">
                  Mín. {formatQty(item.minStock)} {u} · {formatMoney(item.averageCost)}
                </p>
                {item.expirationDate && days !== null && days <= EXPIRING_DAYS && (
                  <p className={cn("text-xs font-bold", days < 0 ? "text-danger" : "text-warning")}>
                    {days < 0 ? "Venció" : "Vence"} {formatExpiration(item.expirationDate)}
                  </p>
                )}
              </div>
              <div className="flex shrink-0 flex-col items-end gap-1">
                <span className="text-sm font-extrabold text-ink">
                  {formatQty(item.stock)} {u}
                </span>
                <Badge tone={meta.tone}>{meta.label}</Badge>
              </div>
              <button
                type="button"
                onClick={(e) => openMenu(e, item)}
                aria-label={`Acciones de ${item.name}`}
                aria-haspopup="menu"
                className="-mr-2 flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-md text-ink-secondary active:bg-surface-muted"
              >
                <MoreHorizontal className="size-5" />
              </button>
            </li>
          );
        })}
        {filteredIngredients.length === 0 && <li className="py-10">{emptyState}</li>}
      </ul>

      <div className="hidden overflow-x-auto rounded-lg border border-line bg-surface-card md:block">
        <table className="w-full min-w-[880px] border-collapse text-sm">
          <thead className="bg-surface-muted">
            <tr>
              <th className={headCell}>Insumo</th>
              <th className={headCell}>Stock actual</th>
              <th className={headCell}>Mínimo</th>
              <th className={headCell}>Unidad</th>
              <th className={headCell}>Costo prom.</th>
              <th className={headCell}>Vencimiento</th>
              <th className={headCell}>Estado</th>
              <th className={cn(headCell, "text-right")}>
                <span className="sr-only">Acciones</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {filteredIngredients.map((item) => {
              const status = getStockStatus(item);
              const meta = STOCK_STATUS_META[status];
              // Barra: llena cuando el stock duplica el mínimo
              const reference = item.minStock > 0 ? item.minStock * 2 : Math.max(item.stock, 1);
              const percent = Math.max(0, Math.min(100, (item.stock / reference) * 100));
              const days = daysUntil(item.expirationDate, now);
              const u = unitShort(item.unit);

              return (
                <tr key={item.id} className="hover:bg-surface-page">
                  <td className="px-4 py-3">
                    <p className="font-bold text-ink">{item.name}</p>
                    <p className="text-xs text-ink-secondary">ID: #{item.id}</p>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-col gap-1.5">
                      <span className="font-bold text-ink">
                        {formatQty(item.stock)} {u}
                      </span>
                      <div className="h-1.5 w-[110px] overflow-hidden rounded-full bg-surface-muted">
                        <div
                          className={cn("h-full rounded-full", meta.bar)}
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-ink-secondary">
                    {formatQty(item.minStock)} {u}
                  </td>
                  <td className="px-4 py-3">
                    <Badge tone="neutral" dot={false}>
                      {u}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 font-bold text-ink">
                    {formatMoney(item.averageCost)}
                  </td>
                  <td className="px-4 py-3">
                    {item.expirationDate && days !== null ? (
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 text-xs font-bold",
                          days < 0
                            ? "text-danger"
                            : days <= EXPIRING_DAYS
                              ? "text-warning"
                              : "text-ink-secondary",
                        )}
                      >
                        {days <= EXPIRING_DAYS && <AlertTriangle className="size-3.5" />}
                        {formatExpiration(item.expirationDate)}
                        {days < 0 ? " · vencido" : ""}
                      </span>
                    ) : (
                      <span className="text-ink-disabled">-</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <Badge tone={meta.tone}>{meta.label}</Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={(e) => openMenu(e, item)}
                      aria-label={`Acciones de ${item.name}`}
                      aria-haspopup="menu"
                      className="inline-flex size-9 cursor-pointer items-center justify-center rounded-md text-ink-secondary hover:bg-surface-muted hover:text-ink"
                    >
                      <MoreHorizontal className="size-5" />
                    </button>
                  </td>
                </tr>
              );
            })}
            {filteredIngredients.length === 0 && (
              <tr>
                <td colSpan={8} className="px-6 py-16">
                  {emptyState}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Menú de acciones de la fila */}
      <Menu
        anchorEl={menuAnchor}
        open={Boolean(menuAnchor)}
        onClose={closeMenu}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
        slotProps={{
          paper: {
            sx: {
              mt: 0.5,
              minWidth: 210,
              borderRadius: "12px",
              border: "1px solid var(--color-line)",
              boxShadow: "var(--shadow-overlay)",
            },
          },
          list: { sx: { p: 0.75 } },
        }}
      >
        <MenuItemButton icon={<PackagePlus className="size-4" />} onClick={runFromMenu(handleOpenStock)}>
          Registrar compra
        </MenuItemButton>
        <MenuItemButton icon={<PackageMinus className="size-4" />} onClick={runFromMenu(handleOpenWaste)}>
          Reportar merma
        </MenuItemButton>
        <MenuItemButton icon={<Pencil className="size-4" />} onClick={runFromMenu(handleEdit)}>
          Editar insumo
        </MenuItemButton>
        <MenuItemButton icon={<History className="size-4" />} onClick={runFromMenu(handleOpenHistory)}>
          Ver historial
        </MenuItemButton>
        <div className="my-1 h-px bg-line" />
        <MenuItemButton
          danger
          icon={<Trash2 className="size-4" />}
          onClick={runFromMenu((item) => setIngredientToDelete(item))}
        >
          Eliminar
        </MenuItemButton>
      </Menu>

      {/* MODALES Y DRAWERS */}

      {/* Drawer de Formulario (Crear/Editar) */}
      <IngredientForm
        key={ingredientToEdit?.id || "new"}
        open={isFormOpen}
        setOpen={setIsFormOpen}
        ingredient={ingredientToEdit}
      />

      <BulkImportModal
        open={isBulkOpen}
        onClose={() => setIsBulkOpen(false)}
      />

      {/* Modal de Stock */}
      {selectedIngredient && (
        <AddStockModal
          open={isStockModalOpen}
          onClose={() => setIsStockModalOpen(false)}
          ingredientId={selectedIngredient.id}
          ingredientName={selectedIngredient.name}
        />
      )}

      {/* Modal de Merma */}
      {selectedIngredient && (
        <WasteReportModal
          open={isWasteModalOpen}
          onClose={() => setIsWasteModalOpen(false)}
          ingredientId={selectedIngredient.id}
          ingredientName={selectedIngredient.name}
        />
      )}

      {/* Modal de Historial de Movimientos */}
      {selectedIngredient && (
        <MovementsHistoryModal
          open={isHistoryModalOpen}
          onClose={() => setIsHistoryModalOpen(false)}
          ingredientId={selectedIngredient.id}
          ingredientName={selectedIngredient.name}
          unit={selectedIngredient.unit}
        />
      )}

      {/* Diálogo de confirmación de eliminación */}
      <DialogShell
        open={!!ingredientToDelete}
        onClose={() => !isDeleting && setIngredientToDelete(null)}
        disableClose={isDeleting}
        icon={<AlertTriangle className="size-5" />}
        iconTone="danger"
        title="¿Eliminar insumo?"
        description={
          <>
            Estás a punto de eliminar{" "}
            <span className="font-bold text-ink">{ingredientToDelete?.name}</span>. Esta acción no
            se puede deshacer y afectará a los productos que utilicen este ingrediente.
          </>
        }
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setIngredientToDelete(null)}
              disabled={isDeleting}
            >
              Cancelar
            </Button>
            <Button variant="danger" onClick={handleDeleteConfirm} loading={isDeleting}>
              {isDeleting ? "Eliminando..." : "Sí, eliminar"}
            </Button>
          </>
        }
      />
    </div>
  );
}

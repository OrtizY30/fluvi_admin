"use client";

import { MapPin, Phone, Store } from "lucide-react";
import { Branch } from "@/src/schemas";
import { Badge, PageHeader } from "@/components/ui/fluvi";
import BtnEditBranch from "./BtnEditBranch";
import BtnDeleteBranch from "./BtnDeleteBranch";
import BtnNewStore from "./BtnNewStore";

/** Página "Tiendas" (antes vivía dentro de /admin/pedidos). */
export default function StoreList({ branches }: { branches: Branch[] }) {
  return (
    <>
      <PageHeader
        title="Tiendas"
        breadcrumb={{ label: "Pedidos" }}
        subtitle="Administra tus tiendas para que tus clientes elijan la más cercana"
        actions={<BtnNewStore />}
      />

      {branches.length ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {branches.map((branch) => (
            <article
              key={branch.id}
              className="flex flex-col rounded-lg border border-line bg-surface-card"
            >
              <div className="flex flex-1 flex-col gap-4 p-5">
                <div className="flex items-start gap-3">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-md bg-brand-soft text-brand-primary">
                    <Store className="size-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate text-lg font-bold leading-6 text-ink">{branch.name}</h3>
                    {/* TODO(diseño): requiere backend — la API no expone estado abierto/cerrado por tienda. */}
                    <Badge tone="success" className="mt-1">
                      Disponible
                    </Badge>
                  </div>
                </div>
                <div className="flex flex-col gap-2 text-sm text-ink-secondary">
                  <span className="flex items-start gap-2">
                    <MapPin className="mt-0.5 size-4 shrink-0" />
                    <span className="min-w-0 break-words">{branch.address || "Sin dirección"}</span>
                  </span>
                  <span className="flex items-center gap-2">
                    <Phone className="size-4 shrink-0" />
                    <span>{branch.phone || "Sin teléfono"}</span>
                  </span>
                </div>
              </div>
              <footer className="flex items-center gap-2 border-t border-line px-5 py-3">
                <BtnEditBranch branch={branch} />
                <BtnDeleteBranch branchId={branch.id} branchName={branch.name} />
              </footer>
            </article>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center gap-3 rounded-lg border border-line bg-surface-card px-6 py-16 text-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-surface-muted text-ink-secondary">
            <Store className="size-6" />
          </span>
          <div className="space-y-1">
            <p className="font-bold text-ink">Crea tu primera tienda</p>
            <p className="text-sm text-ink-secondary">
              Tus clientes podrán elegir en qué tienda recoger o desde cuál enviar su pedido.
            </p>
          </div>
        </div>
      )}
    </>
  );
}

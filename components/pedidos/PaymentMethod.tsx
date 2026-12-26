"use client";

import { useState } from "react";
import Link from "next/link";
import { Info, Pencil, Plus, ShieldCheck, Wallet } from "lucide-react";
import { Methods } from "@/src/schemas";
import { Button, Card, PageHeader } from "@/components/ui/fluvi";
import BtnToogleActiveMethod from "./BtnToogleActiveMethod";
import BtnDeleteMethod from "./BtnDeleteMethod";
import ModalMethodForm from "./ModalMethodForm";

export default function PaymentMethod({ methods }: { methods: Methods[] }) {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Methods | null>(null);
  const closeModal = () => {
    setOpen(false);
    setEditing(null);
  };
  const activeCount = methods.filter((m) => m.active).length;

  return (
    <>
      <PageHeader
        title="Configuración de pedidos"
        breadcrumb={{ label: "Pedidos" }}
        subtitle="Elige los métodos de pago que aceptas en tus pedidos"
        actions={
          <Button icon={<Plus className="size-4" />} onClick={() => setOpen(true)}>
            Nuevo método
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
        <Card
          title="Métodos de pago"
          description={
            methods.length
              ? `${activeCount} de ${methods.length} activos`
              : "Aún no tienes métodos de pago"
          }
        >
          <ul className="flex flex-col divide-y divide-line">
            {methods.length ? (
              methods.map((method) => (
                <li key={method.id} className="flex items-center gap-3 py-3 first:pt-0">
                  <BtnToogleActiveMethod method={method} />
                  <button
                    type="button"
                    onClick={() => {
                      setEditing(method);
                      setOpen(true);
                    }}
                    aria-label={`Editar ${method.name}`}
                    title="Editar"
                    className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-md text-ink-secondary transition-colors hover:bg-surface-muted hover:text-ink"
                  >
                    <Pencil className="size-4" />
                  </button>
                  <BtnDeleteMethod methodId={method.id} />
                </li>
              ))
            ) : (
              <li className="flex flex-col items-center gap-2 py-8 text-center">
                <span className="flex size-12 items-center justify-center rounded-full bg-surface-muted text-ink-secondary">
                  <Wallet className="size-6" />
                </span>
                <p className="text-sm font-bold text-ink">Agrega tu primer método de pago</p>
                <p className="text-xs text-ink-secondary">
                  Por ejemplo: efectivo, Nequi, llave Bre-B o datáfono.
                </p>
              </li>
            )}
          </ul>

          <button
            type="button"
            onClick={() => setOpen(true)}
            className="mt-4 flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-md border border-dashed border-line-strong text-sm font-bold text-ink-secondary transition-colors hover:border-brand-primary hover:bg-brand-soft hover:text-brand-primary"
          >
            <Plus className="size-4" />
            Agregar método de pago
          </button>
        </Card>

        <div className="flex flex-col gap-4">
        <aside className="flex h-fit items-start gap-3 rounded-lg bg-success-soft p-4 text-sm text-success">
          <ShieldCheck className="mt-0.5 size-4 shrink-0" />
          <p>
            Tus números de Nequi, Daviplata, llaves Bre-B y cuentas están protegidos: el cliente debe escribir su
            nombre, correo y celular para verlos, y cada consulta queda registrada.
          </p>
        </aside>
        <aside className="flex h-fit items-start gap-3 rounded-lg bg-info-soft p-4 text-sm text-info">
          <Info className="mt-0.5 size-4 shrink-0" />
          <p>
            Las tiendas ahora tienen su propia página en{" "}
            <Link href="/admin/tiendas" className="font-bold underline underline-offset-2">
              Pedidos › Tiendas
            </Link>
            .
          </p>
        </aside>
        </div>
      </div>

      {open ? (
        <ModalMethodForm key={editing?.id ?? "new"} open={open} onClose={closeModal} method={editing} />
      ) : null}
    </>
  );
}

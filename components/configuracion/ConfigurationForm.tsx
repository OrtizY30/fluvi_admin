"use client";

import { Lock, Store, User } from "lucide-react";
import PhoneInput from "react-phone-number-input";
import "react-phone-number-input/style.css";
import Link from "next/link";
import React, { useActionState, useEffect, useState } from "react";
import CountrySelect from "@/components/ui/CountrySelect";
import { updateAccount } from "@/actions/profile/update-account-action";
import { useActionFeedback } from "@/src/hooks/useActionFeedback";
import { useUserStore } from "@/store/useUserStore";
import { useBusinessStore } from "@/store/useBusinessStore";
import { Badge, Button, Card, TextField } from "@/components/ui/fluvi";
import { menuHost } from "@/components/dashboard/format";

// TODO(diseño): confirmar con negocio el nombre comercial de cada plan (BASIC ↔ "Emprende").
export const PLAN_LABELS: Record<string, string> = {
  FREE: "Prueba gratuita",
  BASIC: "Emprende",
  PREMIUM: "Premium",
};

function formatDate(date?: Date | null) {
  if (!date) return null;
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return null;
  return new Intl.DateTimeFormat("es-CO", { day: "numeric", month: "long", year: "numeric" }).format(d);
}

export default function ConfigurationForm() {
  const user = useUserStore((state) => state.user);
  const business = useBusinessStore((state) => state.business);
  const key = user?.id ?? "empty"; // remonta los campos cuando llega el usuario

  const planLabel = user?.subscriptionType ? PLAN_LABELS[user.subscriptionType] : null;
  const subscriptionEnd = formatDate(user?.subscriptionEnd);

  // El campo de celular espera el formato +573001234567 (sin espacios ni guiones).
  const toE164 = (value?: string | null) => (value ?? "").replace(/[^\d+]/g, "");
  const [phone, setPhone] = useState(toE164(user?.phone));
  useEffect(() => setPhone(toE164(user?.phone)), [user?.phone]);

  const [state, dispatch, isPending] = useActionState(updateAccount, { errors: [], success: "" });
  useActionFeedback(state, { errorToast: false });

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
      <Card
        title="Información de la cuenta"
        description="Tus datos de contacto. Los usamos para avisarte de tu cuenta y tus pagos."
        className="lg:col-span-2"
      >
        <form key={key} className="flex flex-col gap-5" action={dispatch}>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <TextField
              label="Tu nombre"
              name="ownerName"
              id="ownerName"
              icon={<User className="size-4" />}
              placeholder="Ej: Carlos Pérez"
              autoComplete="name"
              defaultValue={user?.ownerName ?? ""}
            />
            <TextField
              label="Nombre del negocio"
              name="businessName"
              id="businessName"
              icon={<Store className="size-4" />}
              defaultValue={business?.name ?? user?.business?.name ?? ""}
              readOnly
              disabled
              help={
                <>
                  Se cambia en{" "}
                  <Link href="/admin/setting-business" className="font-bold text-brand-primary underline">
                    Información del negocio
                  </Link>
                  , junto con el logo y la portada.
                </>
              }
            />
            <TextField
              label="Dominio de tu menú"
              name="domain"
              id="domain"
              // Se muestra la dirección real del menú (sale de NEXT_PUBLIC_MENU_URL, igual que el QR).
              defaultValue={user?.domain ?? ""}
              placeholder="tu-negocio"
              // El dominio no se cambia desde aquí: rompería el QR impreso y los enlaces compartidos.
              readOnly
              disabled
              icon={<Lock className="size-4" />}
              help={
                user?.domain
                  ? `Tu menú está en ${menuHost(user.domain)}. Para cambiarlo, escríbenos a soporte.`
                  : "Es la dirección con la que tus clientes encuentran tu menú."
              }
              className="md:col-span-2"
            />
            <TextField
              label="Correo electrónico"
              name="email"
              id="email"
              type="email"
              icon={<Lock className="size-4" />}
              placeholder="micorreo@gmail.com"
              defaultValue={user?.email ?? ""}
              // El correo es el usuario de acceso: solo se cambia a través de soporte.
              readOnly
              disabled
              help="Es tu usuario para entrar. Para cambiarlo, escríbenos a soporte."
              className="md:col-span-2"
            />
            <div className="flex flex-col gap-1.5">
              <label className="text-[13px] font-bold text-ink" htmlFor="phone">
                Celular
              </label>
              <PhoneInput
                id="phone"
                name="phone"
                defaultCountry="CO"
                international
                value={phone}
                onChange={(v) => setPhone(v ?? "")}
                className="flex h-11 w-full items-center rounded-sm border border-line-strong bg-surface-card px-3 text-sm text-ink shadow-soft focus-within:border-brand-primary focus-within:shadow-focus [&_input]:bg-transparent [&_input]:outline-none"
              />
            </div>
            <CountrySelect defaultValue={user?.country?.toLowerCase() ?? ""} name="country" />
          </div>

          {state.errors.length > 0 && (
            <p role="alert" className="rounded-md bg-danger-soft px-3 py-2 text-sm font-semibold text-danger">
              {state.errors[0]}
            </p>
          )}

          <div className="flex justify-end">
            <Button type="submit" loading={isPending}>
              {isPending ? "Guardando..." : "Guardar cambios"}
            </Button>
          </div>
        </form>
      </Card>

      <div className="flex flex-col gap-5">
        {planLabel && (
          <section className="rounded-lg bg-brand-primary p-5 text-white shadow-card">
            <div className="flex items-start justify-between gap-2">
              <p className="text-lg font-extrabold">Plan {planLabel}</p>
              <Badge tone="accent" dot={false}>
                Actual
              </Badge>
            </div>
            {subscriptionEnd && <p className="mt-1 text-xs text-white/85">Vigente hasta el {subscriptionEnd}</p>}
            <Link
              href="/admin/configuracion/suscripcion"
              className="mt-4 flex h-9 w-full items-center justify-center rounded-md bg-surface-card text-[13px] font-bold text-brand-primary hover:bg-brand-soft"
            >
              Ver planes
            </Link>
          </section>
        )}

        {user && (
          <Card title="Estado de la cuenta">
            <dl className="flex flex-col gap-3 text-sm">
              <div className="flex items-center justify-between">
                <dt className="text-ink-secondary">Estado</dt>
                <dd>
                  <Badge tone={user.isActive ? "success" : "danger"}>{user.isActive ? "Activa" : "Inactiva"}</Badge>
                </dd>
              </div>
              {planLabel && (
                <div className="flex items-center justify-between">
                  <dt className="text-ink-secondary">Plan</dt>
                  <dd className="font-bold text-ink">{planLabel}</dd>
                </div>
              )}
              {subscriptionEnd && (
                <div className="flex items-center justify-between">
                  <dt className="text-ink-secondary">Vence</dt>
                  <dd className="font-bold text-ink">{subscriptionEnd}</dd>
                </div>
              )}
              {/* TODO(diseño): requiere backend — "Verificación" de la cuenta no existe en la API; se omite. */}
            </dl>
          </Card>
        )}
      </div>
    </div>
  );
}

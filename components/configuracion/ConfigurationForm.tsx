"use client";

import { Info, Lock, Phone } from "lucide-react";
import Link from "next/link";
import React from "react";
import { useUserStore } from "@/store/useUserStore";
import { useBusinessStore } from "@/store/useBusinessStore";
import { Badge, Button, Card, SelectField, TextField } from "@/components/ui/fluvi";
import { menuHost } from "@/components/dashboard/format";

const countries = [
  { value: "colombia", label: "Colombia", flag: "🇨🇴" },
  { value: "mexico", label: "México", flag: "🇲🇽" },
  { value: "argentina", label: "Argentina", flag: "🇦🇷" },
  { value: "chile", label: "Chile", flag: "🇨🇱" },
  { value: "peru", label: "Perú", flag: "🇵🇪" },
  { value: "ecuador", label: "Ecuador", flag: "🇪🇨" },
];

const businessTypes = [
  { value: "restaurant", label: "Restaurante" },
  { value: "cafe", label: "Cafetería" },
  { value: "bar", label: "Bar" },
  { value: "bakery", label: "Panadería" },
  { value: "fastfood", label: "Comida rápida" },
  { value: "other", label: "Otro" },
];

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

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
      <Card
        title="Información de la cuenta"
        description="Los datos con los que identificamos tu negocio en Fluvi."
        className="lg:col-span-2"
      >
        <div className="mb-5 flex gap-2.5 rounded-md bg-warning-soft p-3 text-xs text-warning">
          <Info className="mt-0.5 size-4 shrink-0" />
          <p>
            Los cambios en esta sección pueden tardar hasta <span className="font-bold">24 horas</span> en verse en tu
            menú. Si tienes dudas, escríbenos a{" "}
            <Link href="/admin/soporte" className="font-bold underline">
              soporte
            </Link>
            .
          </p>
        </div>

        {/* TODO(diseño): requiere backend — no existe una acción para actualizar estos datos de la cuenta;
            hoy se solicitan a soporte. El formulario queda listo pero sin envío. */}
        <form key={key} className="flex flex-col gap-5" onSubmit={(e) => e.preventDefault()}>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <TextField
              label="Nombre del negocio"
              name="name"
              id="name"
              placeholder="Nombre del negocio"
              defaultValue={business?.name ?? user?.business?.name ?? ""}
            />
            <SelectField label="Tipo de negocio" name="businessType" defaultValue="restaurant">
              {businessTypes.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </SelectField>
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
            />
            <TextField
              label="Teléfono"
              name="phone"
              id="phone"
              icon={<Phone className="size-4" />}
              placeholder="321 1234567"
              defaultValue={user?.phone ?? ""}
            />
            <SelectField label="País" name="country" defaultValue={user?.country?.toLowerCase() ?? "colombia"}>
              {countries.map((country) => (
                <option key={country.value} value={country.value}>
                  {country.flag} {country.label}
                </option>
              ))}
            </SelectField>
          </div>

          <div className="flex flex-col items-end gap-1.5">
            <Button type="submit" disabled title="Por ahora estos datos se actualizan a través de soporte">
              Guardar cambios
            </Button>
            <p className="text-xs text-ink-secondary">Por ahora, estos cambios se solicitan a soporte.</p>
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

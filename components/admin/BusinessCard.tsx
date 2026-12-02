"use client";

/* eslint-disable @next/next/no-img-element */
import { useBusinessStore } from "@/store/useBusinessStore";
import { useUserStore } from "@/store/useUserStore";
import { cn } from "@/components/ui/fluvi";
import StoreStatusToggle from "./StoreStatusToggle";
import { PLAN_LABEL, getInitials } from "./nav-config";

function BusinessLogo({ src, name, isOpen }: { src?: string | null; name?: string | null; isOpen?: boolean }) {
  const ring = isOpen === undefined ? "" : isOpen ? "ring-2 ring-success" : "ring-2 ring-danger";
  return src ? (
    <img
      src={src}
      alt=""
      className={cn("size-9 shrink-0 rounded-[10px] bg-surface-card object-cover ring-offset-2 ring-offset-surface-muted", ring)}
    />
  ) : (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-brand-primary text-xs font-bold text-white ring-offset-2 ring-offset-surface-muted",
        ring,
      )}
    >
      {getInitials(name)}
    </span>
  );
}

/** Tarjeta del negocio del sidebar: logo, nombre, plan y estado abierto/cerrado. */
export default function BusinessCard({
  initialIsOpen,
  collapsed = false,
}: {
  initialIsOpen: boolean;
  collapsed?: boolean;
}) {
  const storeBusiness = useBusinessStore((state) => state.business);
  const user = useUserStore((state) => state.user);
  const business = storeBusiness ?? user?.business ?? null;

  const name = business?.name || user?.name || "Mi negocio";
  const logo = business?.logo || business?.image || null;
  const isOpen = typeof business?.isOpen === "boolean" ? business.isOpen : initialIsOpen;
  const plan = user?.subscriptionType ? PLAN_LABEL[user.subscriptionType] : null;

  if (collapsed) {
    return (
      <div
        className="mx-auto flex size-11 items-center justify-center"
        title={`${name} · ${isOpen ? "Tienda abierta" : "Tienda cerrada"}`}
      >
        <BusinessLogo src={logo} name={name} isOpen={isOpen} />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2.5 rounded-md bg-surface-muted p-2.5">
      <div className="flex items-center gap-2.5">
        <BusinessLogo src={logo} name={name} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[13px] font-bold text-ink">{name}</p>
          {plan && <p className="truncate text-xs text-ink-secondary">{plan}</p>}
        </div>
      </div>
      <div className="border-t border-line pt-2">
        <StoreStatusToggle initialIsOpen={initialIsOpen} variant="row" />
      </div>
    </div>
  );
}

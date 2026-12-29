"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { CreditCard, EllipsisVertical, ExternalLink, Headset, LogOut, QrCode } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { disablePush } from "@/src/lib/push";
import { logout } from "@/actions/auth/logout-user-action";
import { useUserStore } from "@/store/useUserStore";
import { useBusinessStore } from "@/store/useBusinessStore";
import { Badge, cn, type BadgeTone } from "@/components/ui/fluvi";
import { getInitials } from "./nav-config";
import { buildMenuUrl } from "@/components/dashboard/format";

const PLAN_BADGE: Record<string, { label: string; tone: BadgeTone }> = {
  FREE: { label: "Gratis", tone: "neutral" },
  BASIC: { label: "Básico", tone: "info" },
  PREMIUM: { label: "Premium", tone: "brand" },
};

/** Avatar de la cuenta: el logo del restaurante; si no tiene, sus iniciales. */
export function UserAvatar({
  name,
  logo,
  className,
}: {
  name?: string | null;
  logo?: string | null;
  className?: string;
}) {
  const [broken, setBroken] = useState(false);
  if (logo && !broken) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={logo}
        alt=""
        aria-hidden="true"
        onError={() => setBroken(true)}
        className={cn("size-9 shrink-0 rounded-full border border-line bg-surface-card object-cover", className)}
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-9 shrink-0 items-center justify-center rounded-full bg-ink text-xs font-bold text-white",
        className,
      )}
    >
      {getInitials(name)}
    </span>
  );
}

function MenuLink({
  href,
  icon: Icon,
  label,
  external,
  trailing,
  onSelect,
}: {
  href: string;
  icon: LucideIcon;
  label: string;
  external?: boolean;
  trailing?: React.ReactNode;
  onSelect: () => void;
}) {
  return (
    <Link
      role="menuitem"
      href={href}
      onClick={onSelect}
      target={external ? "_blank" : undefined}
      rel={external ? "noopener noreferrer" : undefined}
      className="flex h-10 items-center gap-3 rounded-sm px-3 text-sm font-semibold text-ink hover:bg-surface-muted focus-visible:bg-surface-muted focus-visible:outline-none"
    >
      <Icon className="size-[18px] shrink-0 text-ink-secondary" strokeWidth={2} aria-hidden="true" />
      <span className="flex-1 truncate">{label}</span>
      {trailing}
    </Link>
  );
}

/** Fila de usuario al pie del sidebar + menú de usuario (popover). */
export default function UserMenu({ collapsed = false }: { collapsed?: boolean }) {
  const user = useUserStore((state) => state.user);
  const storeBusiness = useBusinessStore((state) => state.business);
  const logo = (storeBusiness ?? user?.business)?.logo || null;
  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const close = () => setOpen(false);
  const plan = user?.subscriptionType ? PLAN_BADGE[user.subscriptionType] : undefined;
  const menuUrl = user?.domain ? buildMenuUrl(user.domain) : null;

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      // Si no se puede quitar el aviso push, igual se cierra la sesión.
      await disablePush().catch(() => {});
      await logout();
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <div ref={rootRef} className="relative">
      {open && (
        <div
          id={menuId}
          role="menu"
          aria-label="Menú de usuario"
          className={cn(
            "animate-fade-in absolute z-50 w-[260px] rounded-lg border border-line bg-surface-card p-1.5 shadow-overlay",
            collapsed ? "bottom-0 left-full ml-3" : "bottom-full left-0 mb-2",
          )}
        >
          <div className="flex items-center gap-3 px-3 pb-3 pt-2">
            <UserAvatar name={user?.name} logo={logo} />
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-ink">{user?.name ?? "Mi cuenta"}</p>
              {user?.email && <p className="truncate text-xs text-ink-secondary">{user.email}</p>}
            </div>
          </div>
          <div className="mb-1 h-px bg-line" />
          {menuUrl && <MenuLink href={menuUrl} icon={ExternalLink} label="Ver mi menú" external onSelect={close} />}
          <MenuLink href="/admin/qr-code" icon={QrCode} label="Ver mi QR" onSelect={close} />
          <MenuLink
            href="/admin/configuracion"
            icon={CreditCard}
            label="Cuenta y plan"
            onSelect={close}
            trailing={plan && <Badge tone={plan.tone} dot={false}>{plan.label}</Badge>}
          />
          <MenuLink href="/admin/soporte" icon={Headset} label="Soporte" onSelect={close} />
          <div className="my-1 h-px bg-line" />
          <button
            type="button"
            role="menuitem"
            disabled={loggingOut}
            onClick={() => void handleLogout()}
            className="flex h-10 w-full cursor-pointer items-center gap-3 rounded-sm px-3 text-sm font-semibold text-danger hover:bg-danger-soft focus-visible:bg-danger-soft focus-visible:outline-none disabled:opacity-60"
          >
            <LogOut className="size-[18px] shrink-0" strokeWidth={2} aria-hidden="true" />
            {loggingOut ? "Cerrando sesión…" : "Cerrar sesión"}
          </button>
        </div>
      )}

      {collapsed ? (
        <button
          ref={buttonRef}
          type="button"
          title={user?.name ?? "Mi cuenta"}
          aria-label="Abrir menú de usuario"
          aria-haspopup="menu"
          aria-expanded={open}
          aria-controls={open ? menuId : undefined}
          onClick={() => setOpen((prev) => !prev)}
          className="mx-auto flex size-11 cursor-pointer items-center justify-center rounded-full focus-visible:shadow-focus focus-visible:outline-none"
        >
          <UserAvatar name={user?.name} logo={logo} />
        </button>
      ) : (
        <div className="flex items-center gap-3 px-1">
          <UserAvatar name={user?.name} logo={logo} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] font-bold text-ink">{user?.name ?? ""}</p>
            {/* TODO(diseño): el diseño muestra el rol ("Administrador"); la API no lo expone, se usa el correo. */}
            <p className="truncate text-xs text-ink-secondary">{user?.email ?? ""}</p>
          </div>
          <button
            ref={buttonRef}
            type="button"
            aria-label="Abrir menú de usuario"
            aria-haspopup="menu"
            aria-expanded={open}
            aria-controls={open ? menuId : undefined}
            onClick={() => setOpen((prev) => !prev)}
            className={cn(
              "flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-sm text-ink-secondary transition-colors hover:bg-surface-muted focus-visible:shadow-focus focus-visible:outline-none",
              open && "bg-surface-muted",
            )}
          >
            <EllipsisVertical className="size-[18px]" strokeWidth={2} aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}

"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { cn } from "@/components/ui/fluvi";
import NavItem from "@/components/ui/NavItem";
import SidebarGroup from "./SidebarGroup";
import { activeLeafHref, groupForPath, isPathWithin, navSectionsFor } from "./nav-config";
import { usePendingOrdersCount } from "./usePendingOrdersCount";

type SidebarNavProps = {
  collapsed?: boolean;
  /** El plan incluye pedidos en línea, inventario y finanzas. */
  canOperate?: boolean;
  /** Se llama al navegar (p. ej. para cerrar el drawer móvil). */
  onNavigate?: () => void;
};

/** Navegación por secciones del admin. Solo un grupo abierto; se abre el de la ruta actual. */
export default function SidebarNav({ collapsed = false, canOperate = true, onNavigate }: SidebarNavProps) {
  const pathname = usePathname() ?? "/admin";
  const pendingCount = usePendingOrdersCount();
  const sections = navSectionsFor(canOperate);

  const [openId, setOpenId] = useState<string | null>(() => groupForPath(pathname));
  const [prevPath, setPrevPath] = useState(pathname);
  if (prevPath !== pathname) {
    setPrevPath(pathname);
    const current = groupForPath(pathname);
    if (current) setOpenId(current);
  }

  return (
    <nav aria-label="Navegación principal" className="flex flex-col gap-4">
      {sections.map((section, index) => (
        <div key={section.title} className="flex flex-col gap-0.5">
          {collapsed ? (
            index > 0 && <span aria-hidden="true" className="mx-auto mb-1 h-px w-6 bg-line" />
          ) : (
            <p className="px-3 pb-1.5 text-[11px] font-bold uppercase tracking-[0.08em] text-ink/40">{section.title}</p>
          )}
          <ul className={cn("flex flex-col gap-0.5", collapsed && "items-center")}>
            {section.entries.map((entry) => (
              <li key={entry.id} className="w-full">
                {entry.type === "link" ? (
                  <NavItem
                    href={entry.href}
                    label={entry.label}
                    icon={entry.icon}
                    active={isPathWithin(pathname, entry.href)}
                    count={entry.badge === "pendingOrders" ? pendingCount : null}
                    collapsed={collapsed}
                    onNavigate={onNavigate}
                  />
                ) : (
                  <SidebarGroup
                    group={entry}
                    open={openId === entry.id}
                    onToggle={() => setOpenId((prev) => (prev === entry.id ? null : entry.id))}
                    activeHref={activeLeafHref(pathname, entry.children)}
                    pendingCount={pendingCount}
                    collapsed={collapsed}
                    onNavigate={onNavigate}
                  />
                )}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}

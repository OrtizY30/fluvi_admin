"use client";

import { useEffect, useState, useTransition } from "react";
import { Switch } from "@mui/material";
import { Clock } from "lucide-react";
import { toast } from "react-toastify";
import { setStoreStatus } from "@/actions/horary/set-store-status-action";
import { useBusinessStore } from "@/store/useBusinessStore";
import { useHorariesStore } from "@/store/useHorariesStore";
import { useUserStore } from "@/store/useUserStore";
import { FluviToast } from "@/components/ui/FluviToast";

const DEFAULT_TIMEZONE = "America/Bogota";
const WEEKDAY_ENUM = [
  "DOMINGO",
  "LUNES",
  "MARTES",
  "MIERCOLES",
  "JUEVES",
  "VIERNES",
  "SABADO",
] as const;

type SimpleHorary = { day: string; openTime: string; closeTime: string };

function resolveSafeTimezone(tz?: string | null): string {
  if (!tz || typeof tz !== "string") return DEFAULT_TIMEZONE;
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: tz });
    return tz;
  } catch {
    return DEFAULT_TIMEZONE;
  }
}

function toMinutes(hhmm: string): number | null {
  const match = /^(\d{1,2}):(\d{2})$/.exec(hhmm?.trim() ?? "");
  if (!match) return null;
  const h = Number(match[1]);
  const m = Number(match[2]);
  if (h > 23 || m > 59) return null;
  return h * 60 + m;
}

function getZonedClock(now: Date, tz?: string | null) {
  const fmt = new Intl.DateTimeFormat("en-US", {
    timeZone: resolveSafeTimezone(tz),
    hour: "2-digit",
    minute: "2-digit",
    weekday: "short",
    hourCycle: "h23",
  });
  const parts: Record<string, string> = {};
  for (const part of fmt.formatToParts(now)) {
    parts[part.type] = part.value;
  }
  const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const hour = Number(parts.hour);
  const minute = Number(parts.minute);
  return {
    weekday: weekdays.indexOf(parts.weekday),
    minutes: (Number.isNaN(hour) ? 0 : hour) * 60 + (Number.isNaN(minute) ? 0 : minute),
  };
}

function isWithinHorary(
  horaries: SimpleHorary[],
  tz?: string | null,
  now: Date = new Date()
): boolean {
  const { weekday, minutes } = getZonedClock(now, tz);
  if (weekday < 0) return true;
  const today = WEEKDAY_ENUM[weekday];
  const yesterday = WEEKDAY_ENUM[(weekday + 6) % 7];

  const check = (h: SimpleHorary | undefined, isPrevDay: boolean): boolean => {
    if (!h) return false;
    const open = toMinutes(h.openTime);
    const close = toMinutes(h.closeTime);
    if (open === null || close === null) return false;
    if (open === close) return !isPrevDay;
    if (close > open) return !isPrevDay && minutes >= open && minutes < close;
    return isPrevDay ? minutes < close : minutes >= open;
  };

  return (
    check(horaries.find((h) => h.day === today), false) ||
    check(horaries.find((h) => h.day === yesterday), true)
  );
}

function nextOpeningToday(
  horaries: SimpleHorary[],
  tz?: string | null,
  now: Date = new Date()
): string | null {
  const { weekday, minutes } = getZonedClock(now, tz);
  if (weekday < 0) return null;
  const todayHorary = horaries.find((h) => h.day === WEEKDAY_ENUM[weekday]);
  const open = todayHorary ? toMinutes(todayHorary.openTime) : null;
  return open !== null && open > minutes ? todayHorary!.openTime : null;
}

type StoreStatusToggleProps = {
  initialIsOpen: boolean;
};

export default function StoreStatusToggle({
  initialIsOpen,
}: StoreStatusToggleProps) {
  const business = useBusinessStore((state) => state.business);
  const setIsOpen = useBusinessStore((state) => state.setIsOpen);
  const horaries = useHorariesStore((state) => state.horaries);
  const user = useUserStore((state) => state.user);
  const setUser = useUserStore((state) => state.setUser);

  const [localIsOpen, setLocalIsOpen] = useState<boolean>(initialIsOpen);
  const [outsideHorary, setOutsideHorary] = useState<{
    outside: boolean;
    nextOpening: string | null;
  }>({ outside: false, nextOpening: null });
  const [isPending, startTransition] = useTransition();

  const isOpen =
    typeof business?.isOpen === "boolean" ? business.isOpen : localIsOpen;

  useEffect(() => {
    setLocalIsOpen(initialIsOpen);
  }, [initialIsOpen]);

  useEffect(() => {
    const evaluateHorary = () => {
      if (!isOpen) {
        setOutsideHorary({ outside: false, nextOpening: null });
        return;
      }

      if (typeof business?.isOpenNow === "boolean") {
        setOutsideHorary({
          outside: !business.isOpenNow,
          nextOpening: business.nextOpening ?? null,
        });
        return;
      }

      if (horaries.length > 0) {
        const now = new Date();
        const within = isWithinHorary(horaries, business?.timezone, now);
        setOutsideHorary({
          outside: !within,
          nextOpening: within
            ? null
            : nextOpeningToday(horaries, business?.timezone, now),
        });
        return;
      }

      setOutsideHorary({ outside: false, nextOpening: null });
    };

    evaluateHorary();
    const interval = setInterval(evaluateHorary, 60_000);
    return () => clearInterval(interval);
  }, [isOpen, business?.isOpenNow, business?.nextOpening, business?.timezone, horaries]);

  useEffect(() => {
    const handleStatusChanged = (event: Event) => {
      const detail = (event as CustomEvent).detail;
      const nextIsOpen =
        typeof detail === "boolean"
          ? detail
          : typeof detail?.isOpen === "boolean"
            ? detail.isOpen
            : null;

      if (nextIsOpen === null) return;

      setLocalIsOpen(nextIsOpen);
      setIsOpen(nextIsOpen);

      const currentUser = useUserStore.getState().user;
      if (currentUser?.business) {
        useUserStore.getState().setUser({
          ...currentUser,
          business: {
            ...currentUser.business,
            isOpen: nextIsOpen,
          },
        });
      }
    };

    window.addEventListener("businessStatusChanged", handleStatusChanged);
    return () => {
      window.removeEventListener("businessStatusChanged", handleStatusChanged);
    };
  }, [setIsOpen]);

  const handleToggle = () => {
    if (isPending) return;
    const previous = isOpen;
    const next = !previous;

    setLocalIsOpen(next);
    setIsOpen(next);
    if (user?.business) {
      setUser({
        ...user,
        business: {
          ...user.business,
          isOpen: next,
        },
      });
    }

    startTransition(async () => {
      try {
        const result = await setStoreStatus(next);

        if (result.error) {
          setLocalIsOpen(previous);
          setIsOpen(previous);
          const currentUser = useUserStore.getState().user;
          if (currentUser?.business) {
            useUserStore.getState().setUser({
              ...currentUser,
              business: {
                ...currentUser.business,
                isOpen: previous,
              },
            });
          }
          toast.error(<FluviToast type="error" msg={result.error} />);
          return;
        }

        toast.success(
          <FluviToast
            type="success"
            msg={result.success || (next ? "Tienda abierta" : "Tienda cerrada")}
          />
        );
      } catch {
        setLocalIsOpen(previous);
        setIsOpen(previous);
        const currentUser = useUserStore.getState().user;
        if (currentUser?.business) {
          useUserStore.getState().setUser({
            ...currentUser,
            business: {
              ...currentUser.business,
              isOpen: previous,
            },
          });
        }
        toast.error(
          <FluviToast
            type="error"
            msg="No se pudo actualizar el estado de la tienda"
          />
        );
      }
    });
  };

  return (
    <div className="flex items-center gap-2 flex-wrap justify-end">
      {isOpen && outsideHorary.outside && (
        <span
          role="status"
          title={
            outsideHorary.nextOpening
              ? `Tienda marcada abierta, pero fuera de horario. Abre a las ${outsideHorary.nextOpening}.`
              : "Tienda marcada abierta, pero fuera del horario de atención."
          }
          className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-800 whitespace-nowrap"
        >
          <Clock className="size-3 shrink-0" aria-hidden="true" />
          <span>
            Fuera de horario
            {outsideHorary.nextOpening
              ? ` · Abre ${outsideHorary.nextOpening}`
              : ""}
          </span>
        </span>
      )}
      <div className="flex items-center gap-2 rounded-full border border-gray-200 bg-gray-50 px-3 py-1">
        <span
          className={`h-2.5 w-2.5 rounded-full ${
            isOpen ? "bg-emerald-500" : "bg-red-500"
          }`}
          aria-hidden="true"
        />
        <span
          className={`text-xs font-bold ${
            isOpen ? "text-emerald-700" : "text-red-700"
          }`}
        >
          {isOpen ? "Tienda abierta" : "Tienda cerrada"}
        </span>
        <Switch
          size="small"
          checked={isOpen}
          disabled={isPending}
          onChange={handleToggle}
          inputProps={{
            "aria-label": isOpen
              ? "Tienda abierta, cambiar a cerrada"
              : "Tienda cerrada, cambiar a abierta",
          }}
          sx={{
            "& .MuiSwitch-switchBase.Mui-checked": {
              color: "#10b981",
            },
            "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": {
              backgroundColor: "#10b981",
            },
          }}
        />
      </div>
    </div>
  );
}

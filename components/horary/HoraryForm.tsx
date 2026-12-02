"use client";
import React, { startTransition, useActionState, useState } from "react";
import { format, parse } from "date-fns";
import { Check, Pencil, X } from "lucide-react";
import { Horary } from "@/src/schemas";
import { updateHorary } from "@/actions/horary/update-horary-action";
import { useActionFeedback } from "@/src/hooks/useActionFeedback";
import { Switch } from "@/components/ui/fluvi";

type HoraryFormProps = {
  horary: Horary;
};

// Convención del backend: un día cerrado se guarda como 00:00 - 00:00.
const CLOSED_TIME = "00:00";
// Horario sugerido al reabrir un día cerrado (solo precarga los campos; se guarda al confirmar).
const SUGGESTED_OPEN = "09:00";
const SUGGESTED_CLOSE = "22:00";

const timeInput =
  "h-9 rounded-sm border border-line-strong bg-surface-card px-2 text-sm text-ink shadow-soft " +
  "focus:border-brand-primary focus:shadow-focus focus:outline-none";

function formatTime(time: string) {
  if (!time) return "";
  const date = parse(time, "HH:mm", new Date());
  return format(date, "hh:mm a");
}

/** Fila de un día del horario de atención: switch abierto/cerrado, apertura y cierre. */
export default function HoraryForm({ horary }: HoraryFormProps) {
  const [editing, setEditing] = useState(false);
  const updateHoraryWithId = updateHorary.bind(null, horary.id);
  const [state, dispatch, isPending] = useActionState(updateHoraryWithId, {
    errors: [],
    success: "",
    data: {
      day: "",
      openTime: "",
      closeTime: "",
    },
  });

  useActionFeedback(state, {
    onSuccess: () => {
      setEditing(false);
    },
  });

  const isClosed = horary.openTime === CLOSED_TIME && horary.closeTime === CLOSED_TIME;
  const formId = `horary-form-${horary.id}`;

  const handleToggle = (open: boolean) => {
    if (open) {
      // Abrir: muestra los campos para elegir el horario y guardar.
      setEditing(true);
      return;
    }
    setEditing(false);
    const fd = new FormData();
    fd.set("day", horary.day);
    fd.set("openTime", CLOSED_TIME);
    fd.set("closeTime", CLOSED_TIME);
    startTransition(() => dispatch(fd));
  };

  return (
    <div className="flex flex-col gap-2 border-b border-line py-3 last:border-0 sm:flex-row sm:items-center sm:gap-4">
      <div className="flex items-center gap-3 sm:w-40">
        <Switch
          checked={editing || !isClosed}
          onChange={handleToggle}
          disabled={isPending}
          aria-label={`${horary.day}: ${isClosed ? "cerrado" : "abierto"}`}
        />
        <span className="text-sm font-bold text-ink">{horary.day}</span>
      </div>

      <div className="flex flex-1 items-center justify-between gap-3">
        {editing ? (
          <>
            <form action={dispatch} id={formId} className="flex flex-wrap items-center gap-2">
              <input name="day" type="hidden" defaultValue={horary.day || ""} />
              <input
                aria-label="Hora de apertura"
                name="openTime"
                type="time"
                defaultValue={isClosed ? SUGGESTED_OPEN : horary.openTime || SUGGESTED_OPEN}
                className={timeInput}
              />
              <span className="text-ink-secondary">a</span>
              <input
                aria-label="Hora de cierre"
                name="closeTime"
                type="time"
                defaultValue={isClosed ? SUGGESTED_CLOSE : horary.closeTime || SUGGESTED_CLOSE}
                className={timeInput}
              />
            </form>
            <div className="flex items-center gap-1">
              <button
                type="submit"
                form={formId}
                title="Guardar"
                aria-label="Guardar horario"
                disabled={isPending}
                className="inline-flex size-9 cursor-pointer items-center justify-center rounded-sm bg-success text-white transition hover:brightness-90 disabled:opacity-50"
              >
                <Check className="size-4" />
              </button>
              <button
                type="button"
                title="Cancelar"
                aria-label="Cancelar"
                onClick={() => setEditing(false)}
                className="inline-flex size-9 cursor-pointer items-center justify-center rounded-sm border border-line-strong text-ink-secondary hover:bg-surface-muted"
              >
                <X className="size-4" />
              </button>
            </div>
          </>
        ) : (
          <>
            {isClosed ? (
              <span className="rounded-full bg-surface-muted px-3 py-1 text-xs font-bold text-ink-secondary">
                Cerrado todo el día
              </span>
            ) : (
              <div className="flex items-center gap-2 text-sm text-ink">
                <span className="rounded-sm border border-line px-2.5 py-1.5">{formatTime(horary.openTime)}</span>
                <span className="text-ink-secondary">a</span>
                <span className="rounded-sm border border-line px-2.5 py-1.5">{formatTime(horary.closeTime)}</span>
              </div>
            )}
            <button
              title="Editar"
              aria-label={`Editar horario del ${horary.day}`}
              onClick={() => setEditing(true)}
              className="inline-flex size-9 cursor-pointer items-center justify-center rounded-sm text-ink-secondary transition-colors hover:bg-surface-muted hover:text-ink"
            >
              <Pencil className="size-4" />
            </button>
          </>
        )}
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";
import { Button, TextField } from "@/components/ui/fluvi";
import DialogShell from "@/components/inventory/DialogShell";
import type { DiningTable } from "./types";

const DEFAULT_ZONES = ["Local", "Terraza"];

function ZoneField({ value, zones, onChange }: { value: string; zones: string[]; onChange: (v: string) => void }) {
  const options = [...new Set([...DEFAULT_ZONES, ...zones])];
  return (
    <div className="flex flex-col gap-2">
      <TextField label="Zona" maxLength={30} value={value} onChange={(e) => onChange(e.target.value)} />
      <div className="flex flex-wrap gap-2">
        {options.map((z) => (
          <button
            key={z}
            type="button"
            aria-pressed={value === z}
            onClick={() => onChange(z)}
            className={`h-9 cursor-pointer rounded-full px-3.5 text-[13px] font-bold ${value === z ? "bg-ink text-white" : "border border-line bg-surface-card text-ink"}`}
          >
            {z}
          </button>
        ))}
      </div>
    </div>
  );
}

const inRange = (value: string, max: number) => {
  const n = Number(value);
  return Number.isInteger(n) && n >= 1 && n <= max;
};

export function AddTablesDialog({
  zone: initialZone,
  zones,
  busy,
  onClose,
  onSubmit,
}: {
  zone: string;
  zones: string[];
  busy: boolean;
  onClose: () => void;
  onSubmit: (input: { count: number; seats: number; zone: string }) => void;
}) {
  const [count, setCount] = useState("4");
  const [seats, setSeats] = useState("4");
  const [zone, setZone] = useState(initialZone);
  const valid = inRange(count, 50) && inRange(seats, 50) && zone.trim().length > 0;

  return (
    <DialogShell
      open
      onClose={onClose}
      title="Agregar mesas"
      description="Se numeran solas. Después puedes cambiar el nombre, los puestos y el lugar de cada una."
      footer={
        <Button
          size="lg"
          fullWidth
          disabled={!valid}
          loading={busy}
          onClick={() => onSubmit({ count: Number(count), seats: Number(seats), zone: zone.trim() })}
        >
          Agregar {inRange(count, 50) ? count : ""} {count === "1" ? "mesa" : "mesas"}
        </Button>
      }
    >
      <div className="grid grid-cols-2 gap-3">
        <TextField label="Cuántas mesas" inputMode="numeric" value={count} onChange={(e) => setCount(e.target.value.replace(/\D/g, ""))} error={count && !inRange(count, 50) ? "De 1 a 50" : undefined} />
        <TextField label="Puestos por mesa" inputMode="numeric" value={seats} onChange={(e) => setSeats(e.target.value.replace(/\D/g, ""))} error={seats && !inRange(seats, 50) ? "De 1 a 50" : undefined} />
      </div>
      <ZoneField value={zone} zones={zones} onChange={setZone} />
    </DialogShell>
  );
}

export function EditTableDialog({
  table,
  zones,
  busy,
  onClose,
  onSubmit,
  onDelete,
}: {
  table: DiningTable;
  zones: string[];
  busy: boolean;
  onClose: () => void;
  onSubmit: (input: { name: string; seats: number; zone: string }) => void;
  onDelete: () => void;
}) {
  const [name, setName] = useState(table.name);
  const [seats, setSeats] = useState(String(table.seats));
  const [zone, setZone] = useState(table.zone);
  const [confirming, setConfirming] = useState(false);
  const valid = name.trim().length > 0 && inRange(seats, 50) && zone.trim().length > 0;

  return (
    <DialogShell
      open
      onClose={onClose}
      title={`Editar ${table.name}`}
      footer={
        <>
          <Button
            variant={confirming ? "danger" : "ghost"}
            icon={<Trash2 className="size-4" />}
            disabled={busy}
            onClick={() => (confirming ? onDelete() : setConfirming(true))}
          >
            {confirming ? "Sí, eliminar" : "Eliminar"}
          </Button>
          <Button
            disabled={!valid}
            loading={busy}
            onClick={() => onSubmit({ name: name.trim(), seats: Number(seats), zone: zone.trim() })}
          >
            Guardar
          </Button>
        </>
      }
    >
      <div className="grid grid-cols-[1.6fr_1fr] gap-3">
        <TextField label="Nombre" maxLength={30} value={name} onChange={(e) => setName(e.target.value)} />
        <TextField label="Puestos" inputMode="numeric" value={seats} onChange={(e) => setSeats(e.target.value.replace(/\D/g, ""))} error={seats && !inRange(seats, 50) ? "De 1 a 50" : undefined} />
      </div>
      <ZoneField value={zone} zones={zones} onChange={setZone} />
    </DialogShell>
  );
}

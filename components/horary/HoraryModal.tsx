import { Dialog } from "@mui/material";
import React from "react";
import HoraryForm from "./HoraryForm";
import { useHorariesStore } from "@/store/useHorariesStore";
import { X } from "lucide-react";

type HoraryModalProps = {
  open: boolean;
  setOpen: () => void;
};

export default function HoraryModal({ open, setOpen }: HoraryModalProps) {
  const horaries = useHorariesStore((state) => state.horaries);
  if (!horaries) return;

  return (
    <Dialog
      open={open}
      onClose={setOpen}
      aria-labelledby="horary-dialog-title"
      PaperProps={{
        sx: { borderRadius: "24px", m: 1, boxShadow: "var(--shadow-overlay)" },
      }}
    >
      <div className="w-full md:w-xl">
        <header className="flex items-center justify-between border-b border-line px-4 md:px-6 py-4">
          <h2 id="horary-dialog-title" className="text-lg font-extrabold text-ink">
            Horario de atención
          </h2>
          <button
            onClick={setOpen}
            aria-label="Cerrar"
            className="cursor-pointer rounded-full p-1.5 text-ink-secondary hover:bg-surface-muted hover:text-ink"
          >
            <X className="size-5" />
          </button>
        </header>
        <p className="px-4 md:px-6 pt-4 text-xs text-ink-secondary">
          Usa el interruptor para marcar un día como cerrado.
        </p>
        <div className="flex flex-col px-4 md:px-6 pb-4">
          {horaries.map((horary) => (
            <HoraryForm key={horary.id} horary={horary} />
          ))}
        </div>
      </div>
    </Dialog>
  );
}

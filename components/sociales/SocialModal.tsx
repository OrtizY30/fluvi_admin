import { Dialog } from "@mui/material";
import React from "react";
import { X } from "lucide-react";
import SocialMediaForm from "./SocialMediaForm";

type SocialmediaModalProps = {
  open: boolean;
  setOpen: () => void;
};

export default function SocialmediaModal({ open, setOpen }: SocialmediaModalProps) {
  return (
    <Dialog
      open={open}
      onClose={setOpen}
      aria-labelledby="social-dialog-title"
      PaperProps={{
        sx: { borderRadius: "24px", m: 1, boxShadow: "var(--shadow-overlay)" },
      }}
    >
      <div className="w-full sm:w-xl">
        <header className="flex items-center justify-between border-b border-line px-4 md:px-6 py-4">
          <div>
            <h2 id="social-dialog-title" className="text-lg font-extrabold text-ink">
              Redes sociales
            </h2>
            <p className="text-xs text-ink-secondary">Los enlaces que agregues se verán en tu menú.</p>
          </div>
          <button
            onClick={setOpen}
            aria-label="Cerrar"
            className="cursor-pointer rounded-full p-1.5 text-ink-secondary hover:bg-surface-muted hover:text-ink"
          >
            <X className="size-5" />
          </button>
        </header>
        <div className="px-4 md:px-6 py-5">
          <SocialMediaForm setOpen={setOpen} />
        </div>
      </div>
    </Dialog>
  );
}

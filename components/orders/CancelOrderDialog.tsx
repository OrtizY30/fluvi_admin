"use client";

import { useEffect, useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Typography,
} from "@mui/material";
import { AlertTriangle } from "lucide-react";
import { Order } from "@/src/schemas";

type CancelOrderDialogProps = {
  open: boolean;
  order: Order | null;
  isLoading: boolean;
  onClose: () => void;
  onConfirm: (orderId: number, reason?: string) => void;
};

export default function CancelOrderDialog({
  open,
  order,
  isLoading,
  onClose,
  onConfirm,
}: CancelOrderDialogProps) {
  const [reason, setReason] = useState("");

  useEffect(() => {
    if (!open) {
      setReason("");
    }
  }, [open, order?.id]);

  if (!order) return null;

  const isPending = order.status === "PENDING";
  const ticketLabel = order.ticketNumber
    ? `Ticket #${String(order.ticketNumber).padStart(2, "0")}`
    : `Pedido #${order.id}`;

  const title = isPending
    ? `Rechazar ${ticketLabel}`
    : `Cancelar ${ticketLabel}`;

  const description = isPending
    ? "¿Seguro que deseas rechazar este pedido? El cliente será notificado de la cancelación."
    : "¿Seguro que deseas cancelar este pedido confirmado? El stock descontado de sus recetas se devolverá al inventario.";

  const confirmLabel = isPending
    ? isLoading
      ? "Rechazando..."
      : "Rechazar pedido"
    : isLoading
      ? "Cancelando..."
      : "Cancelar pedido";

  const handleSubmit = () => {
    onConfirm(order.id, reason.trim() || undefined);
  };

  return (
    <Dialog
      open={open}
      onClose={isLoading ? undefined : onClose}
      fullWidth
      maxWidth="xs"
      PaperProps={{
        sx: { borderRadius: 4, p: 0.5 },
      }}
    >
      <DialogTitle className="flex items-center gap-2 font-bold text-gray-800">
        <AlertTriangle size={20} className="text-rose-600 shrink-0" />
        <span>{title}</span>
      </DialogTitle>

      <DialogContent className="space-y-4">
        <Typography variant="body2" className="text-gray-600">
          {description}
        </Typography>

        <TextField
          label="Motivo (opcional)"
          placeholder="Ej. Producto agotado, solicitud del cliente..."
          value={reason}
          onChange={(e) => setReason(e.target.value.slice(0, 200))}
          fullWidth
          multiline
          minRows={2}
          maxRows={4}
          disabled={isLoading}
          inputProps={{ maxLength: 200 }}
          helperText={`${reason.length}/200 caracteres`}
          sx={{ mt: 1 }}
        />
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2, gap: 1 }}>
        <Button
          variant="text"
          color="inherit"
          onClick={onClose}
          disabled={isLoading}
          sx={{ fontWeight: "bold", textTransform: "none" }}
        >
          Volver
        </Button>
        <Button
          variant="contained"
          color="error"
          onClick={handleSubmit}
          disabled={isLoading}
          sx={{
            borderRadius: 2.5,
            px: 2.5,
            fontWeight: "bold",
            textTransform: "none",
            boxShadow: "none",
          }}
        >
          {confirmLabel}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

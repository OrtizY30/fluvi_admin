"use client";

import { useEffect, useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  CircularProgress,
} from "@mui/material";
import { X, Calendar } from "lucide-react";
import { getMovements } from "@/actions/inventory/ingredients-actions";

type MovementsHistoryModalProps = {
  open: boolean;
  onClose: () => void;
  ingredientId: number;
  ingredientName: string;
};

export default function MovementsHistoryModal({
  open,
  onClose,
  ingredientId,
  ingredientName,
}: MovementsHistoryModalProps) {
  const [movements, setMovements] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (open && ingredientId) {
      const fetchMovements = async () => {
        setLoading(true);
        try {
          const res = await getMovements(ingredientId);
          setMovements(res);
        } catch (err) {
          console.error("Error fetching movements:", err);
        } finally {
          setLoading(false);
        }
      };
      fetchMovements();
    }
  }, [open, ingredientId]);

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="md"
      PaperProps={{ sx: { borderRadius: "24px", p: 1 } }}
    >
      <DialogTitle className="flex justify-between items-center pb-2 border-b border-gray-100">
        <div>
          <Typography variant="h6" className="font-black text-gray-800">
            Historial de Movimientos
          </Typography>
          <Typography variant="caption" className="text-gray-500 font-bold">
            Insumo: {ingredientName} (ID: #{ingredientId})
          </Typography>
        </div>
        <Button
          onClick={onClose}
          size="small"
          sx={{
            minWidth: "auto",
            p: 1,
            borderRadius: "50%",
            color: "gray.400",
          }}
        >
          <X size={20} />
        </Button>
      </DialogTitle>

      <DialogContent className="pt-4">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3">
            <CircularProgress size={36} className="text-brand-primary" />
            <Typography className="text-gray-500 font-bold text-sm">
              Cargando historial de stock...
            </Typography>
          </div>
        ) : movements.length === 0 ? (
          <div className="text-center py-16 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
            <Calendar size={48} className="text-gray-300 mx-auto mb-3" />
            <Typography className="text-gray-400 font-bold">
              No hay movimientos registrados para este insumo.
            </Typography>
          </div>
        ) : (
          <TableContainer component={Paper} elevation={0} className="border border-gray-100 rounded-xl overflow-hidden mt-2 max-h-[400px]">
            <Table stickyHeader size="small">
              <TableHead>
                <TableRow>
                  <TableCell className="font-bold text-gray-600 bg-gray-50 text-xs py-3">Fecha/Hora</TableCell>
                  <TableCell className="font-bold text-gray-600 bg-gray-50 text-xs py-3 text-center">Tipo</TableCell>
                  <TableCell className="font-bold text-gray-600 bg-gray-50 text-xs py-3 text-right">Cantidad</TableCell>
                  <TableCell className="font-bold text-gray-600 bg-gray-50 text-xs py-3">Motivo / Descripción</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {movements.map((m: any) => {
                  const date = new Date(m.createdAt).toLocaleString("es-ES", {
                    day: "numeric",
                    month: "short",
                    hour: "2-digit",
                    minute: "2-digit",
                  });

                  let typeLabel = "Entrada";
                  let typeColor = "bg-green-50 text-green-700 border-green-100";
                  let qtyPrefix = "+";
                  let qtyColor = "text-green-600";

                  if (m.type === "SALE") {
                    typeLabel = "Venta";
                    typeColor = "bg-amber-50 text-amber-700 border-amber-100";
                    qtyPrefix = "-";
                    qtyColor = "text-amber-600";
                  } else if (m.type === "WASTE") {
                    typeLabel = "Merma";
                    typeColor = "bg-red-50 text-red-700 border-red-100";
                    qtyPrefix = "-";
                    qtyColor = "text-red-600";
                  }

                  return (
                    <TableRow key={m.id} hover className="transition-all">
                      <TableCell className="py-2.5 text-xs text-gray-500 whitespace-nowrap">{date}</TableCell>
                      <TableCell className="py-2.5 text-center">
                        <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold border ${typeColor}`}>
                          {typeLabel}
                        </span>
                      </TableCell>
                      <TableCell className={`py-2.5 text-right font-black text-xs ${qtyColor}`}>
                        {qtyPrefix}{m.quantity}
                      </TableCell>
                      <TableCell className="py-2.5 text-xs text-gray-600 font-semibold">{m.reason || "-"}</TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </DialogContent>

      <DialogActions className="p-4 border-t border-gray-100">
        <Button
          onClick={onClose}
          variant="contained"
          sx={{
            borderRadius: "14px",
            textTransform: "none",
            fontWeight: "bold",
            bgcolor: "brand.primary",
            "&:hover": { bgcolor: "brand.hover" },
            px: 4,
          }}
        >
          Cerrar
        </Button>
      </DialogActions>
    </Dialog>
  );
}

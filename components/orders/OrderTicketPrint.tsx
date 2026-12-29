"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Order } from "@/src/schemas";
import { useBusinessStore } from "@/store/useBusinessStore";
import {
  formatDateTimeInTimezone,
  getOrderItemModifiers,
  getOrderItemProductName,
  getOrderItemVariantName,
  getOrderTicketLabel,
  getSafeTimezone,
} from "./order-utils";

type OrderTicketPrintProps = {
  order: Order;
  businessName?: string | null;
  timezone?: string | null;
  usePortal?: boolean;
};

const PRINT_STYLES = `
  .fluvi-ticket-print-root {
    display: none;
  }

  @page {
    size: 80mm auto;
    margin: 0;
  }

  @media print {
    html,
    body {
      width: 80mm !important;
      margin: 0 !important;
      padding: 0 !important;
      background: #ffffff !important;
      color: #000000 !important;
      height: auto !important;
      overflow: visible !important;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }

    body > *:not(#fluvi-order-ticket-print) {
      display: none !important;
    }

    #fluvi-order-ticket-print {
      display: block !important;
      width: 80mm !important;
      max-width: 80mm !important;
      margin: 0 !important;
      padding: 4mm !important;
      box-sizing: border-box !important;
      background: #ffffff !important;
      color: #000000 !important;
      font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace !important;
      line-height: 1.3 !important;
      position: static !important;
      visibility: visible !important;
    }

    #fluvi-order-ticket-print * {
      visibility: visible !important;
      color: #000000 !important;
      box-shadow: none !important;
    }
  }
`;

export default function OrderTicketPrint({
  order,
  businessName,
  timezone,
  usePortal = true,
}: OrderTicketPrintProps) {
  const [mounted, setMounted] = useState(false);
  const storeBusiness = useBusinessStore((state) => state.business);

  useEffect(() => {
    setMounted(true);
  }, []);

  const resolvedBusinessName = businessName ?? storeBusiness?.name ?? "Fluvi";
  const resolvedTz = getSafeTimezone(timezone ?? storeBusiness?.timezone);
  const ticketLabel = getOrderTicketLabel(order);
  const formattedDate = formatDateTimeInTimezone(order.createdAt, resolvedTz);

  const ticketContent = (
    <div id="fluvi-order-ticket-print" className="fluvi-ticket-print-root">
      <style dangerouslySetInnerHTML={{ __html: PRINT_STYLES }} />

      <div style={{ textAlign: "center", marginBottom: "8px" }}>
        {resolvedBusinessName && (
          <div
            style={{
              fontSize: "16px",
              fontWeight: 900,
              textTransform: "uppercase",
              marginBottom: "4px",
            }}
          >
            {resolvedBusinessName}
          </div>
        )}
        <div
          style={{
            fontSize: "24px",
            fontWeight: 900,
            letterSpacing: "0.5px",
          }}
        >
          {ticketLabel}
        </div>
        <div style={{ fontSize: "13px", fontWeight: 700 }}>
          Ref: #{order.id} · {formattedDate}
        </div>
        {order.branch?.name && (
          <div
            style={{
              marginTop: "6px",
              padding: "4px 6px",
              border: "2px solid #000",
              fontSize: "16px",
              fontWeight: 900,
              textTransform: "uppercase",
            }}
          >
            Sucursal: {order.branch.name}
          </div>
        )}
      </div>

      <div
        style={{
          borderTop: "2px dashed #000",
          margin: "8px 0",
        }}
      />

      {/* Datos de cliente, dirección y forma de pago en letra grande */}
      <div style={{ fontSize: "15px", marginBottom: "8px" }}>
        {order.customerName && (
          <div style={{ marginBottom: "4px" }}>
            <span style={{ fontWeight: 900 }}>CLIENTE: </span>
            <span style={{ fontWeight: 700 }}>{order.customerName}</span>
          </div>
        )}
        {order.customerPhone && (
          <div style={{ marginBottom: "4px" }}>
            <span style={{ fontWeight: 900 }}>TEL: </span>
            <span style={{ fontWeight: 700 }}>{order.customerPhone}</span>
          </div>
        )}
        {order.address && (
          <div style={{ marginBottom: "6px", fontSize: "16px" }}>
            <div style={{ fontWeight: 900 }}>DIRECCIÓN:</div>
            <div style={{ fontWeight: 700 }}>{order.address}</div>
          </div>
        )}
        <div
          style={{
            marginTop: "6px",
            padding: "4px 6px",
            border: "1.5px solid #000",
            fontSize: "16px",
            fontWeight: 900,
          }}
        >
          PAGO: {order.paymentMethod || "No especificado"}
        </div>
      </div>

      <div
        style={{
          borderTop: "2px dashed #000",
          margin: "8px 0",
        }}
      />

      {/* Detalle de ítems */}
      <div style={{ marginBottom: "8px" }}>
        <div
          style={{
            fontSize: "15px",
            fontWeight: 900,
            textTransform: "uppercase",
            marginBottom: "6px",
          }}
        >
          PRODUCTOS ({order.items.length})
        </div>

        {order.items.map((item, idx) => {
          const productName = getOrderItemProductName(item);
          const variantName = getOrderItemVariantName(item);
          const modifiers = getOrderItemModifiers(item);

          return (
            <div
              key={item.id ?? `${item.productId ?? "deleted"}-${idx}`}
              style={{
                paddingBottom: "8px",
                marginBottom: "8px",
                borderBottom:
                  idx < order.items.length - 1 ? "1px dotted #000" : "none",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                  gap: "6px",
                  fontSize: "17px",
                  fontWeight: 900,
                }}
              >
                <span>
                  {item.quantity}x {productName}
                </span>
                <span style={{ whiteSpace: "nowrap", fontSize: "15px" }}>
                  ${item.subtotal.toLocaleString("es-CO")}
                </span>
              </div>

              {variantName && (
                <div
                  style={{
                    fontSize: "15px",
                    fontWeight: 700,
                    paddingLeft: "10px",
                    marginTop: "2px",
                  }}
                >
                  • {variantName}
                </div>
              )}

              {modifiers.length > 0 && (
                <div style={{ paddingLeft: "10px", marginTop: "3px" }}>
                  {modifiers.map((mod, mIdx) => (
                    <div
                      key={`${mod.name}-${mIdx}`}
                      style={{ fontSize: "14px", fontWeight: 700 }}
                    >
                      + {mod.name}
                    </div>
                  ))}
                </div>
              )}

              {item.notes && (
                <div
                  style={{
                    marginTop: "5px",
                    padding: "4px 6px",
                    border: "2px solid #000",
                    fontSize: "15px",
                    fontWeight: 900,
                  }}
                >
                  NOTA: {item.notes}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Notas generales del pedido */}
      {order.notes && (
        <div
          style={{
            marginBottom: "8px",
            padding: "6px",
            border: "2px solid #000",
            fontSize: "15px",
          }}
        >
          <div style={{ fontWeight: 900, textTransform: "uppercase" }}>
            NOTAS DEL PEDIDO:
          </div>
          <div style={{ fontWeight: 700, whiteSpace: "pre-line" }}>
            {order.notes}
          </div>
        </div>
      )}

      {/* Motivo de cancelación si existe */}
      {order.cancelReason && (
        <div
          style={{
            marginBottom: "8px",
            padding: "6px",
            border: "2px solid #000",
            fontSize: "15px",
          }}
        >
          <div style={{ fontWeight: 900, textTransform: "uppercase" }}>
            CANCELADO:
          </div>
          <div style={{ fontWeight: 700, whiteSpace: "pre-line" }}>
            {order.cancelReason}
          </div>
        </div>
      )}

      <div
        style={{
          borderTop: "2px dashed #000",
          margin: "8px 0",
        }}
      />

      {(order.deliveryFee ?? 0) > 0 && (
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: "15px", fontWeight: 700 }}>
          <span>
            DOMICILIO{order.deliveryDistanceKm != null ? ` (${order.deliveryDistanceKm.toLocaleString("es-CO")} km)` : ""}
          </span>
          <span>${(order.deliveryFee ?? 0).toLocaleString("es-CO")}</span>
        </div>
      )}

      {/* Total */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          fontSize: "20px",
          fontWeight: 900,
          marginTop: "6px",
        }}
      >
        <span>TOTAL</span>
        <span>${order.total.toLocaleString("es-CO")}</span>
      </div>
    </div>
  );

  if (!usePortal) {
    return ticketContent;
  }

  if (!mounted || typeof document === "undefined") {
    return null;
  }

  return createPortal(ticketContent, document.body);
}

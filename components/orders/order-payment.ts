import type { MethodsApiResponseType, Order } from "@/src/schemas";
import { whatsappPhone } from "@/src/utils/whatsapp";

const PROOF_TYPES = ["NEQUI", "DAVIPLATA", "BREB", "TRANSFER"];

type PaymentOrder = Pick<Order, "paymentType" | "paidAt" | "status">;

/** El cliente paga por fuera de Fluvi y todavía no se ha marcado como pagado. */
export const awaitsPayment = (o: PaymentOrder) =>
  !!o.paymentType && PROOF_TYPES.includes(o.paymentType) && !o.paidAt && o.status !== "CANCELLED";

export function paymentBadge(
  o: PaymentOrder & Pick<Order, "paymentMethod" | "proofRequestedAt">
): { label: string; tone: "warning" | "info" | "success" } | null {
  if (o.paidAt) return { label: "Pagado", tone: "success" };
  if (!awaitsPayment(o)) return null;
  const method = o.paymentMethod || "Transferencia";
  return o.proofRequestedAt
    ? { label: `${method} · comprobante pedido`, tone: "info" }
    : { label: `${method} · falta comprobante`, tone: "warning" };
}

/** Enlace de WhatsApp al cliente con el pedido, el total y los datos para pagar. */
export function proofWhatsappUrl(
  order: Order,
  methods: MethodsApiResponseType,
  business: { name?: string | null; country?: string | null }
): string | null {
  const phone = whatsappPhone(order.customerPhone, business.country);
  if (!phone) return null;
  const name = order.customerName?.trim().split(/\s+/)[0];
  const wanted = order.paymentMethod?.trim().toLowerCase();
  const method = methods.find((m) => m.name.trim().toLowerCase() === wanted);
  const account = method?.accountValue
    ? [
        `*${method.name}*: ${method.accountValue}`,
        method.bankName && `Banco: ${method.bankName}${method.accountType ? ` (${method.accountType})` : ""}`,
        method.holderName && `A nombre de: ${method.holderName}`,
        method.instructions,
      ]
        .filter(Boolean)
        .join("\n")
    : `Método de pago: ${order.paymentMethod}`;
  const text = [
    `Hola${name ? `, ${name}` : ""}. Te escribimos de ${business.name || "el restaurante"}.`,
    `Recibimos tu pedido #${order.ticketNumber} por *$${Math.round(order.total).toLocaleString("es-CO")}*.`,
    `Puedes pagar aquí:\n${account}`,
    "Quedamos atentos a tu comprobante de pago para confirmar el pedido. ¡Gracias!",
  ].join("\n\n");
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}

import "server-only";
import getToken from "@/src/auth/token";
import { API_URL } from "@/src/config/site";
import { MethodsApiResponse, type MethodsApiResponseType } from "@/src/schemas";

/** Métodos de pago del negocio. Si fallan, la página carga igual sin ellos. */
export async function getPaymentMethods(): Promise<MethodsApiResponseType> {
  try {
    const token = await getToken();
    const res = await fetch(`${API_URL}/business/payment-method`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    return res.ok ? MethodsApiResponse.parse(await res.json()) : [];
  } catch {
    return [];
  }
}

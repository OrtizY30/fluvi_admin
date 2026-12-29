const DIAL_CODES: Record<string, string> = {
  co: "57", colombia: "57", mx: "52", mexico: "52", pe: "51", peru: "51", ec: "593", ecuador: "593",
  cl: "56", chile: "56", ar: "54", argentina: "54", pa: "507", panama: "507", do: "1", republica_dominicana: "1",
  us: "1", usa: "1", estados_unidos: "1", united_states: "1", es: "34", espana: "34", spain: "34",
};

/** Número con indicativo para wa.me. Misma regla que fluvi_menu/src/hooks/useFormatMessage.ts. */
export function whatsappPhone(rawPhone?: string | null, country?: string | null): string {
  const digits = (rawPhone ?? "").replace(/\D/g, "");
  if (!digits) return "";
  const key = (country ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLowerCase().replace(/\s+/g, "_");
  const code = DIAL_CODES[key];
  if (!code || (digits.startsWith(code) && digits.length >= code.length + 8)) return digits;
  return code + digits;
}

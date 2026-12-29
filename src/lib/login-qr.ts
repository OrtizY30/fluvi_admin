const CODE = /^[0-9a-f]{32}$/;

export function parseLoginCode(value: unknown): string | null {
  return typeof value === "string" && CODE.test(value) ? value : null;
}

/** Dirección que va en el QR del computador. */
export function loginQrUrl(origin: string, code: string): string {
  return `${origin}/vincular?codigo=${code}`;
}

/** Código de un QR leído con la cámara, o null si es otro QR (el del menú, por ejemplo). */
export function readLoginQr(text: string): string | null {
  try {
    const url = new URL(text);
    return url.pathname === "/vincular" ? parseLoginCode(url.searchParams.get("codigo")) : null;
  } catch {
    return null;
  }
}

/** "Chrome en Windows", a partir del user-agent. */
export function deviceLabel(ua: string): string {
  const browser = /Edg\//.test(ua) ? "Edge"
    : /OPR\//.test(ua) ? "Opera"
    : /Firefox\//.test(ua) ? "Firefox"
    : /Chrome\//.test(ua) ? "Chrome"
    : /Safari\//.test(ua) ? "Safari"
    : "Navegador";
  const os = /Windows/.test(ua) ? "Windows"
    : /iPad|iPhone/.test(ua) ? "iOS"
    : /Android/.test(ua) ? "Android"
    : /CrOS/.test(ua) ? "Chromebook"
    : /Mac OS X/.test(ua) ? "Mac"
    : /Linux/.test(ua) ? "Linux"
    : null;
  return os ? `${browser} en ${os}` : browser;
}

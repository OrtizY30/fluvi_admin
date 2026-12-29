import { NextResponse, type NextRequest } from "next/server";
import { API_URL } from "@/src/config/site";
import { setSessionCookie } from "@/src/auth/session-cookie";
import { deviceLabel, parseLoginCode } from "@/src/lib/login-qr";
import { readJsonSafe } from "@/src/lib/api";

/**
 * Lo usa la pantalla de login del computador: sin cuerpo útil pide un código nuevo; con
 * { code, secret } pregunta cómo va y, al aprobarse, guarda la sesión en la cookie.
 */
export async function POST(request: NextRequest) {
  // Un formulario de otro sitio no puede enviar JSON sin permiso (CORS): evita que abran sesión por ti.
  if (!request.headers.get("content-type")?.startsWith("application/json")) {
    return NextResponse.json({ error: "Solicitud no válida" }, { status: 415 });
  }
  const body = (await request.json().catch(() => null)) as { code?: unknown; secret?: unknown } | null;
  const code = parseLoginCode(body?.code);
  const secret = parseLoginCode(body?.secret);
  const claiming = code !== null && secret !== null;

  let res: Response;
  try {
    res = await fetch(`${API_URL}/auth/qr/${claiming ? "claim" : "start"}`, {
      method: "POST",
      cache: "no-store",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(claiming ? { code, secret } : { device: deviceLabel(request.headers.get("user-agent") ?? "") }),
    });
  } catch {
    return NextResponse.json({ error: "Sin conexión con el servidor" }, { status: 502 });
  }
  const json = (await readJsonSafe(res)) as Record<string, unknown> | null;
  if (!res.ok || !json) return NextResponse.json({ error: "No disponible" }, { status: res.ok ? 502 : res.status });
  if (!claiming) return NextResponse.json(json);

  if (json.status === "OK" && typeof json.token === "string") await setSessionCookie(json.token);
  // El token nunca llega al navegador fuera de la cookie httpOnly.
  return NextResponse.json({ status: json.status });
}

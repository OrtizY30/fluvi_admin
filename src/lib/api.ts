import "server-only";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import getToken from "@/src/auth/token";
import { API_URL } from "@/src/config/site";

export async function apiFetch(
  path: string,
  init: RequestInit = {}
): Promise<Response> {
  const token = await getToken();
  const baseUrl = API_URL;
  const url = path.startsWith("http")
    ? path
    : `${baseUrl}${path.startsWith("/") ? path : `/${path}`}`;

  const headers = new Headers(init.headers);
  if (token && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const res = await fetch(url, {
    ...init,
    headers,
  });

  if (res.status === 401) {
    try {
      const cookieStore = await cookies();
      cookieStore.delete("FLUVI_AUTH_TOKEN");
    } catch {
      // En render de Server Component Next 15 no permite mutar cookies;
      // el redirect al login permitirá renovar la sesión.
    }
    redirect("/auth/login?expired=1");
  }

  return res;
}

export async function readJsonSafe(res: Response): Promise<unknown> {
  const text = await res.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

export function getApiErrorMessage(
  json: unknown,
  fallback = "Ocurrió un error inesperado"
): string {
  if (typeof json === "string" && json.trim().length > 0) {
    return json;
  }
  if (json && typeof json === "object") {
    const record = json as { error?: unknown; message?: unknown };
    if (typeof record.error === "string" && record.error.trim().length > 0) {
      return record.error;
    }
    if (
      typeof record.message === "string" &&
      record.message.trim().length > 0
    ) {
      return record.message;
    }
  }
  return fallback;
}

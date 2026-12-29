import "server-only";
import { apiFetch, getApiErrorMessage, readJsonSafe } from "./api";

export type ActionResult<T> = { ok: true; data: T } | { ok: false; error: string };

/** Llamada al backend desde una server action, con el error ya listo para mostrar. */
export async function apiAction<T>(method: string, path: string, body?: unknown): Promise<ActionResult<T>> {
  let res: Response;
  try {
    // El redirect de sesión vencida (dentro de apiFetch) debe propagarse: solo se atrapa el fallo de red.
    res = await apiFetch(path, {
      method,
      cache: "no-store",
      headers: { "Content-Type": "application/json" },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
  } catch (error) {
    if (error instanceof TypeError) return { ok: false, error: "No se pudo conectar con el servidor" };
    throw error;
  }
  const json = await readJsonSafe(res);
  return res.ok ? { ok: true, data: json as T } : { ok: false, error: getApiErrorMessage(json) };
}

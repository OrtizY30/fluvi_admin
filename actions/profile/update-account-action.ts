"use server";

import { revalidatePath } from "next/cache";
import { apiFetch, getApiErrorMessage, readJsonSafe } from "@/src/lib/api";

export type AccountState = { errors: string[]; success: string };

/** Guarda los datos del dueño (nombre, celular y país). Correo y dominio no se cambian aquí. */
export async function updateAccount(_prev: AccountState, formData: FormData): Promise<AccountState> {
  const ownerName = String(formData.get("ownerName") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();
  const country = String(formData.get("country") ?? "").trim();

  const errors: string[] = [];
  if (!ownerName) errors.push("Escribe tu nombre.");
  if (phone.replace(/\D/g, "").length < 7) errors.push("Escribe un celular válido.");
  if (!country) errors.push("Elige un país.");
  if (errors.length) return { errors, success: "" };

  try {
    const res = await apiFetch("/profile/account", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ownerName, phone, country }),
    });
    const json = await readJsonSafe(res);
    if (!res.ok) {
      return { errors: [getApiErrorMessage(json, "No se pudieron guardar los datos")], success: "" };
    }
    revalidatePath("/admin", "layout");
    return { errors: [], success: "Datos de la cuenta guardados" };
  } catch {
    return { errors: ["Error de conexión con el servidor"], success: "" };
  }
}

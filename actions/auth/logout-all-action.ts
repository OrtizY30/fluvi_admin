"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { apiFetch, getApiErrorMessage, readJsonSafe } from "@/src/lib/api";

export type LogoutAllResult = {
  error: string;
};

export async function logoutAll(): Promise<LogoutAllResult> {
  let res: Response;
  try {
    res = await apiFetch("/auth/logout-all", {
      method: "POST",
    });
  } catch (error) {
    if (
      error &&
      typeof error === "object" &&
      "digest" in error &&
      typeof (error as { digest?: unknown }).digest === "string" &&
      (error as { digest: string }).digest.startsWith("NEXT_REDIRECT")
    ) {
      throw error;
    }
    return {
      error: "Error de conexión con el servidor",
    };
  }

  const json = await readJsonSafe(res);

  if (!res.ok) {
    return {
      error: getApiErrorMessage(
        json,
        "No se pudo cerrar sesión en todos los dispositivos"
      ),
    };
  }

  const cookieStore = await cookies();
  cookieStore.delete("FLUVI_AUTH_TOKEN");
  redirect("/auth/login?reason=logout-all");
}

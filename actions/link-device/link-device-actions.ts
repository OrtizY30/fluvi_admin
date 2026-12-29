"use server";

import { apiAction, type ActionResult } from "@/src/lib/api-action";

/** El teléfono leyó el QR: devuelve qué equipo pide entrar. */
export async function scanLoginQr(code: string): Promise<ActionResult<{ device: string | null }>> {
  return apiAction("POST", "/auth/qr/scan", { code });
}

export async function answerLoginQr(code: string, approve: boolean): Promise<ActionResult<{ ok: true }>> {
  return apiAction("POST", "/auth/qr/answer", { code, approve });
}

"use server";

import { headers } from "next/headers";
import getToken from "@/src/auth/token";
import { API_URL } from "@/src/config/site";

type Result = { ok: true; message: string } | { ok: false; error: string };

async function post(path: string, body?: unknown): Promise<Result> {
  try {
    const [token, h] = await Promise.all([getToken(), headers()]);
    const res = await fetch(`${API_URL}/push/${path}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        "X-Device": h.get("user-agent") ?? "",
      },
      body: JSON.stringify(body ?? {}),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) return { ok: false, error: typeof json.error === "string" ? json.error : "Error inesperado" };
    return { ok: true, message: json.message ?? "" };
  } catch {
    return { ok: false, error: "No se pudo conectar con el servidor" };
  }
}

export async function getPushKey(): Promise<string | null> {
  try {
    const token = await getToken();
    const res = await fetch(`${API_URL}/push/key`, { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" });
    if (!res.ok) return null;
    const json = await res.json();
    return typeof json.publicKey === "string" ? json.publicKey : null;
  } catch {
    return null;
  }
}

export async function savePushSubscription(subscription: PushSubscriptionJSON): Promise<Result> {
  return post("subscribe", { endpoint: subscription.endpoint, keys: subscription.keys });
}

export async function removePushSubscription(endpoint: string): Promise<Result> {
  return post("unsubscribe", { endpoint });
}

export async function sendTestPush(): Promise<Result> {
  return post("test");
}

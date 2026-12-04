"use server";

import { cookies } from "next/headers";
import { redirect, unstable_rethrow } from "next/navigation";
import { getApiErrorMessage, readJsonSafe } from "@/src/lib/api";
import { RegisterShcema } from "@/src/schemas";
import { API_URL } from "@/src/config/site";

// Registro con link de Fluvi Central: correo → código → datos de la cuenta.
// El backend exige el link en cada paso; aquí solo se reenvía y se validan los datos.

export type StepResult = { ok: boolean; error?: string; message?: string };

const isValidInvite = (invite: string) => /^[A-Za-z0-9_-]{20,64}$/.test(invite);

const post = async (path: string, body: unknown) => {
  const res = await fetch(`${API_URL}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    cache: "no-store",
  });
  return { res, json: await readJsonSafe(res) };
};

/** ¿El link sirve? Lo usa la página antes de mostrar el formulario. */
export async function checkRegistrationLink(
  invite: string
): Promise<{ valid: boolean; verifiedEmail: string | null }> {
  if (!isValidInvite(invite)) return { valid: false, verifiedEmail: null };
  try {
    const res = await fetch(`${API_URL}/auth/register-link/${invite}`, { cache: "no-store" });
    if (!res.ok) return { valid: false, verifiedEmail: null };
    const json = (await readJsonSafe(res)) as { verifiedEmail?: unknown } | null;
    return {
      valid: true,
      verifiedEmail: typeof json?.verifiedEmail === "string" ? json.verifiedEmail : null,
    };
  } catch {
    return { valid: false, verifiedEmail: null };
  }
}

export async function sendSignupCode(invite: string, email: string): Promise<StepResult> {
  const cleanEmail = email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return { ok: false, error: "Escribe un correo válido." };
  }
  if (!isValidInvite(invite)) return { ok: false, error: "Este link de registro no es válido." };
  try {
    const { res, json } = await post(`/auth/register-link/${invite}/send-code`, { email: cleanEmail });
    if (!res.ok) {
      return { ok: false, error: getApiErrorMessage(json, "No pudimos enviar el código. Intenta de nuevo.") };
    }
    return { ok: true, message: `Te enviamos un código a ${cleanEmail}` };
  } catch {
    return { ok: false, error: "Error de conexión con el servidor" };
  }
}

export async function verifySignupCode(
  invite: string,
  email: string,
  code: string
): Promise<StepResult> {
  if (!isValidInvite(invite)) return { ok: false, error: "Este link de registro no es válido." };
  if (!/^\d{6}$/.test(code)) return { ok: false, error: "El código tiene 6 dígitos." };
  try {
    const { res, json } = await post(`/auth/register-link/${invite}/verify`, {
      email: email.trim().toLowerCase(),
      code,
    });
    if (!res.ok) {
      return { ok: false, error: getApiErrorMessage(json, "No pudimos verificar el código.") };
    }
    return { ok: true };
  } catch {
    return { ok: false, error: "Error de conexión con el servidor" };
  }
}

export type RegisterState = {
  errors: string[];
  data: { ownerName: string; businessName: string; phone: string; country: string };
};

/** Crea la cuenta y entra directo al panel (el correo ya quedó confirmado). */
export async function register(
  invite: string,
  email: string,
  prevState: RegisterState,
  formData: FormData
): Promise<RegisterState> {
  const form = {
    ownerName: ((formData.get("ownerName") as string) ?? "").trim(),
    businessName: ((formData.get("businessName") as string) ?? "").trim(),
    password: (formData.get("password") as string) ?? "",
    password_confirmation: (formData.get("password_confirmation") as string) ?? "",
    phone: ((formData.get("phone") as string) ?? "").trim(),
    country: ((formData.get("country") as string) ?? "").trim(),
    acceptTerms: formData.get("acceptTerms") === "on",
  };
  const data = {
    ownerName: form.ownerName,
    businessName: form.businessName,
    phone: form.phone,
    country: form.country,
  };

  const parsed = RegisterShcema.safeParse(form);
  if (!parsed.success) {
    return { errors: parsed.error.errors.map((e) => e.message), data };
  }
  if (!isValidInvite(invite)) {
    return { errors: ["Este link de registro no es válido."], data };
  }

  let token: string | null = null;
  try {
    const created = await post("/auth/create-account", {
      inviteToken: invite,
      ownerName: parsed.data.ownerName,
      businessName: parsed.data.businessName,
      password: parsed.data.password,
      phone: parsed.data.phone,
      country: parsed.data.country,
      acceptTerms: true,
    });
    if (!created.res.ok) {
      return {
        errors: [getApiErrorMessage(created.json, "No se pudo crear la cuenta. Intenta más tarde.")],
        data,
      };
    }

    // Entrar de una vez con la cuenta recién creada.
    const login = await post("/auth/login", {
      email: email.trim().toLowerCase(),
      password: parsed.data.password,
    });
    if (login.res.ok && typeof login.json === "string" && login.json) token = login.json;
  } catch (error) {
    unstable_rethrow(error);
    return { errors: ["Error de conexión con el servidor"], data };
  }

  if (!token) redirect("/auth/login?reason=registered");

  const authCookies = await cookies();
  authCookies.set({
    name: "FLUVI_AUTH_TOKEN",
    value: token,
    httpOnly: true,
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });
  redirect("/admin/productos");
}

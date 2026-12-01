"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { apiFetch, getApiErrorMessage, readJsonSafe } from "@/src/lib/api";

export type UpdatePasswordState = {
  errors: string[];
  success: string;
};

const UpdatePasswordSchema = z
  .object({
    current_password: z
      .string()
      .min(1, { message: "La contraseña actual es obligatoria." }),
    password: z
      .string()
      .min(8, { message: "La nueva contraseña debe tener al menos 8 caracteres." }),
    password_confirmation: z
      .string()
      .min(1, { message: "Debes confirmar la nueva contraseña." }),
  })
  .refine((data) => data.password === data.password_confirmation, {
    message: "Las contraseñas no coinciden.",
    path: ["password_confirmation"],
  });

function extractValidationErrors(json: unknown): string[] | null {
  if (json && typeof json === "object" && "errors" in json) {
    const rawErrors = (json as { errors?: unknown }).errors;
    if (Array.isArray(rawErrors)) {
      const messages = rawErrors
        .map((item) => {
          if (typeof item === "string") return item;
          if (
            item &&
            typeof item === "object" &&
            "msg" in item &&
            typeof (item as { msg?: unknown }).msg === "string"
          ) {
            return (item as { msg: string }).msg;
          }
          return null;
        })
        .filter((msg): msg is string => Boolean(msg && msg.trim()));
      if (messages.length > 0) return messages;
    }
  }
  return null;
}

export async function updatePassword(
  _prevState: UpdatePasswordState,
  formData: FormData
): Promise<UpdatePasswordState> {
  const input = {
    current_password: String(formData.get("current_password") ?? ""),
    password: String(formData.get("password") ?? ""),
    password_confirmation: String(formData.get("password_confirmation") ?? ""),
  };

  const parsed = UpdatePasswordSchema.safeParse(input);
  if (!parsed.success) {
    return {
      errors: parsed.error.issues.map((issue) => issue.message),
      success: "",
    };
  }

  let res: Response;
  try {
    res = await apiFetch("/auth/update-password", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        current_password: parsed.data.current_password,
        password: parsed.data.password,
      }),
    });
  } catch (error) {
    // Re-lanzar redirects internos de Next.js (p. ej. 401 desde apiFetch)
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
      errors: ["Error de conexión con el servidor"],
      success: "",
    };
  }

  const json = await readJsonSafe(res);

  if (!res.ok) {
    const validationErrors = extractValidationErrors(json);
    return {
      errors: validationErrors ?? [
        getApiErrorMessage(json, "No se pudo actualizar la contraseña"),
      ],
      success: "",
    };
  }

  const cookieStore = await cookies();
  cookieStore.delete("FLUVI_AUTH_TOKEN");
  redirect("/auth/login?reason=password-updated");
}

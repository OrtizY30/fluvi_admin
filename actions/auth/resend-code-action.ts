"use server";

import { getApiErrorMessage, readJsonSafe } from "@/src/lib/api";
import { ForgotPasswordSchema, SuccessSchema } from "@/src/schemas";
import { API_URL } from "@/src/config/site";

type ResendCodeResult = {
  errors: string[];
  success: string;
};

export async function resendCode(email: string): Promise<ResendCodeResult> {
  const normalizedEmail = email.trim().toLowerCase();
  const parsedEmail = ForgotPasswordSchema.safeParse({
    email: normalizedEmail,
  });

  if (!parsedEmail.success) {
    return {
      errors: parsedEmail.error.issues.map((issue) => issue.message),
      success: "",
    };
  }

  try {
    const res = await fetch(
      `${API_URL}/auth/resend-code`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email: normalizedEmail }),
      }
    );

    const json = await readJsonSafe(res);

    if (!res.ok) {
      return {
        errors: [
          getApiErrorMessage(json, "No se pudo reenviar el código. Intenta más tarde."),
        ],
        success: "",
      };
    }

    const parsed = SuccessSchema.safeParse(json);

    return {
      errors: [],
      success: parsed.success
        ? parsed.data
        : "Si la cuenta existe y no está confirmada, enviamos un nuevo código",
    };
  } catch {
    return {
      errors: ["Error de conexión con el servidor"],
      success: "",
    };
  }
}

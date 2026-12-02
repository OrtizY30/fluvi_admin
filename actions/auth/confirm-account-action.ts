"use server";

import { getApiErrorMessage, readJsonSafe } from "@/src/lib/api";
import {
  ForgotPasswordSchema,
  SuccessSchema,
  TokenSchema,
} from "@/src/schemas";
import { API_URL } from "@/src/config/site";

type ActionStateType = {
  errors: string[];
  success: string;
};

export async function confirmAccount(
  email: string,
  token: string,
  prevState: ActionStateType
): Promise<ActionStateType> {
  const normalizedEmail = email.trim().toLowerCase();
  const parsedEmail = ForgotPasswordSchema.safeParse({
    email: normalizedEmail,
  });
  const confirmToken = TokenSchema.safeParse(token);

  const validationErrors: string[] = [];
  if (!parsedEmail.success) {
    validationErrors.push(
      ...parsedEmail.error.issues.map((issue) => issue.message)
    );
  }
  if (!confirmToken.success) {
    validationErrors.push(
      ...confirmToken.error.issues.map((issue) => issue.message)
    );
  }

  if (validationErrors.length > 0) {
    return {
      errors: validationErrors,
      success: "",
    };
  }

  try {
    const res = await fetch(
      `${API_URL}/auth/confirm-account`,
      {
        method: "POST",
        headers: {
          "Content-type": "application/json",
        },
        body: JSON.stringify({
          email: normalizedEmail,
          token: confirmToken.data,
        }),
      }
    );

    const json = await readJsonSafe(res);

    if (!res.ok) {
      return {
        errors: [getApiErrorMessage(json, "Código o correo no válido")],
        success: "",
      };
    }

    const parsed = SuccessSchema.safeParse(json);

    return {
      errors: [],
      success: parsed.success ? parsed.data : "Cuenta confirmada correctamente",
    };
  } catch {
    return {
      ...prevState,
      errors: ["Error de conexión con el servidor"],
      success: "",
    };
  }
}

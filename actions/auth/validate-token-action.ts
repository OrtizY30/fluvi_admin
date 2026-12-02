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

export async function validateToken(
  email: string,
  token: string,
  prevState: ActionStateType
): Promise<ActionStateType> {
  const normalizedEmail = email.trim().toLowerCase();
  const parsedEmail = ForgotPasswordSchema.safeParse({
    email: normalizedEmail,
  });
  const resetPasswordToken = TokenSchema.safeParse(token);

  const validationErrors: string[] = [];
  if (!parsedEmail.success) {
    validationErrors.push(
      ...parsedEmail.error.issues
        .map((issue) => issue.message)
        .filter((msg): msg is string => Boolean(msg))
    );
  }
  if (!resetPasswordToken.success) {
    validationErrors.push(
      ...resetPasswordToken.error.issues
        .map((issue) => issue.message)
        .filter((msg): msg is string => Boolean(msg))
    );
  }

  if (validationErrors.length > 0) {
    return {
      errors: validationErrors,
      success: "",
    };
  }

  const url = `${API_URL}/auth/validate-token`;

  try {
    const req = await fetch(url, {
      method: "POST",
      headers: {
        "Content-type": "application/json",
      },
      body: JSON.stringify({
        email: normalizedEmail,
        token: resetPasswordToken.data,
      }),
    });

    const json = await readJsonSafe(req);
    if (!req.ok) {
      return {
        errors: [getApiErrorMessage(json, "Código o correo no válido")],
        success: "",
      };
    }

    const parsed = SuccessSchema.safeParse(json);
    return {
      errors: [],
      success: parsed.success ? parsed.data : "Código verificado",
    };
  } catch {
    return {
      ...prevState,
      errors: ["Error de conexión con el servidor"],
      success: "",
    };
  }
}

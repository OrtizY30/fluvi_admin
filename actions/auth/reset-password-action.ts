"use server";

import { getApiErrorMessage, readJsonSafe } from "@/src/lib/api";
import {
  ForgotPasswordSchema,
  ResetPasswordSchema,
  SuccessSchema,
} from "@/src/schemas";
import { API_URL } from "@/src/config/site";

type ActionStateType = {
  errors: string[];
  success: string;
  data: {
    password: string;
    password_confirmation: string;
  };
};

export async function resetPassword(
  email: string,
  token: string,
  prevState: ActionStateType,
  formData: FormData
): Promise<ActionStateType> {
  const normalizedEmail = email.trim().toLowerCase();
  const parsedEmail = ForgotPasswordSchema.safeParse({
    email: normalizedEmail,
  });

  const resetPasswordInput = {
    password: (formData.get("password") as string) ?? "",
    password_confirmation:
      (formData.get("password_confirmation") as string) ?? "",
  };

  const resetPasswordResult = ResetPasswordSchema.safeParse(resetPasswordInput);

  const validationErrors: string[] = [];
  if (!parsedEmail.success) {
    validationErrors.push(
      ...parsedEmail.error.issues
        .map((issue) => issue.message)
        .filter((msg): msg is string => Boolean(msg))
    );
  }
  if (!resetPasswordResult.success) {
    validationErrors.push(
      ...resetPasswordResult.error.issues
        .map((issue) => issue.message)
        .filter((msg): msg is string => Boolean(msg))
    );
  }

  if (!parsedEmail.success || !resetPasswordResult.success) {
    return {
      errors: validationErrors,
      success: "",
      data: {
        password: "",
        password_confirmation: "",
      },
    };
  }

  const url = `${API_URL}/auth/reset-password/${token}`;

  try {
    const req = await fetch(url, {
      method: "POST",
      headers: {
        "Content-type": "application/json",
      },
      body: JSON.stringify({
        email: normalizedEmail,
        password: resetPasswordResult.data.password,
      }),
    });

    const json = await readJsonSafe(req);
    if (!req.ok) {
      return {
        errors: [
          getApiErrorMessage(json, "No se pudo restablecer la contraseña"),
        ],
        success: "",
        data: {
          password: "",
          password_confirmation: "",
        },
      };
    }

    const parsed = SuccessSchema.safeParse(json);
    return {
      errors: [],
      success: parsed.success
        ? parsed.data
        : "Contraseña actualizada correctamente",
      data: {
        password: "",
        password_confirmation: "",
      },
    };
  } catch {
    return {
      ...prevState,
      errors: ["Error de conexión con el servidor"],
      success: "",
      data: {
        password: "",
        password_confirmation: "",
      },
    };
  }
}

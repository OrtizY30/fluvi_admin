"use server";

import { getApiErrorMessage, readJsonSafe } from "@/src/lib/api";
import { ForgotPasswordSchema, SuccessSchema } from "@/src/schemas";
import { API_URL } from "@/src/config/site";

type ActionStateType = {
  errors: string[];
  success: string;
  data: { email: string };
};

export async function forgotPassword(
  prevState: ActionStateType,
  formData: FormData
): Promise<ActionStateType> {
  const email = ((formData.get("email") as string) ?? "").trim().toLowerCase();
  const parseResult = ForgotPasswordSchema.safeParse({
    email,
  });

  if (!parseResult.success) {
    return {
      errors: parseResult.error.issues
        .map((issue) => issue.message)
        .filter((msg): msg is string => Boolean(msg)),
      success: "",
      data: { email },
    };
  }

  const url = `${API_URL}/auth/forgot-password`;

  try {
    const req = await fetch(url, {
      method: "POST",
      headers: {
        "Content-type": "application/json",
      },
      body: JSON.stringify({ email }),
    });

    const json = await readJsonSafe(req);

    if (!req.ok) {
      return {
        errors: [
          getApiErrorMessage(
            json,
            "No se pudo procesar la solicitud. Intenta más tarde."
          ),
        ],
        success: "",
        data: { email },
      };
    }

    const parsed = SuccessSchema.safeParse(json);
    const success = parsed.success
      ? parsed.data
      : "Si el correo está registrado, te enviamos un código";

    return {
      ...prevState,
      errors: [],
      success,
      data: { email },
    };
  } catch {
    return {
      ...prevState,
      errors: ["Error de conexión con el servidor"],
      success: "",
      data: { email },
    };
  }
}

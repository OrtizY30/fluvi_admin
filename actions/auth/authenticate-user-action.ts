"use server";

import { getApiErrorMessage, readJsonSafe } from "@/src/lib/api";
import { LoginSchema } from "@/src/schemas";
import { cookies } from "next/headers";
import { redirect, unstable_rethrow } from "next/navigation";
import { API_URL } from "@/src/config/site";

type ActionStateType = {
  errors: string[];
  data: {
    email: string;
  };
};

export async function authenticate(
  prevState: ActionStateType,
  formData: FormData
): Promise<ActionStateType> {
  const email = ((formData.get("email") as string) ?? "").trim();
  const password = (formData.get("password") as string) ?? "";

  const auth = LoginSchema.safeParse({ email, password });

  if (!auth.success) {
    return {
      errors: auth.error.errors.map((issue) => issue.message),
      data: { email },
    };
  }

  const normalizedEmail = auth.data.email.trim().toLowerCase();
  const url = `${API_URL}/auth/login`;

  try {
    const req = await fetch(url, {
      method: "POST",
      headers: {
        "Content-type": "application/json",
      },
      body: JSON.stringify({
        email: normalizedEmail,
        password: auth.data.password,
      }),
    });

    const json = await readJsonSafe(req);

    if (!req.ok) {
      return {
        errors: [
          getApiErrorMessage(
            json,
            "Ocurrió un error inesperado. Intenta más tarde."
          ),
        ],
        data: { email: normalizedEmail },
      };
    }

    if (typeof json !== "string" || !json) {
      return {
        errors: ["Respuesta inválida del servidor. Intenta más tarde."],
        data: { email: normalizedEmail },
      };
    }

    const authCookies = await cookies();

    authCookies.set({
      name: "FLUVI_AUTH_TOKEN",
      value: json,
      httpOnly: true,
      path: "/",
      maxAge: 60 * 60 * 24 * 30, // 30 días
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
    });

    redirect("/admin/productos");
  } catch (error) {
    unstable_rethrow(error);
    return {
      errors: ["Error de conexión con el servidor"],
      data: { email: normalizedEmail },
    };
  }
}

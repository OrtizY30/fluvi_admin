"use server";

import { getApiErrorMessage, readJsonSafe } from "@/src/lib/api";
import { RegisterShcema, SuccessSchema } from "@/src/schemas";
import { API_URL } from "@/src/config/site";

export type ActionStateType = {
  errors: string[];
  success: string;
  registeredEmail?: string;
  data: {
    name: string;
    email: string;
    password: string;
    password_confirmation: string;
    subscriptionType: string;
    phone: string;
    country: string;
  };
};

export async function register(
  prevState: ActionStateType,
  formData: FormData
): Promise<ActionStateType> {
  const rawEmail = (formData.get("email") as string) ?? "";
  const normalizedEmail = rawEmail.trim().toLowerCase();

  const registerForm = {
    name: (formData.get("name") as string) ?? "",
    email: normalizedEmail,
    password: (formData.get("password") as string) ?? "",
    password_confirmation:
      (formData.get("password_confirmation") as string) ?? "",
    subscriptionType: (formData.get("subscriptionType") as string) ?? "",
    phone: (formData.get("phone") as string) ?? "",
    country: (formData.get("country") as string) ?? "",
  };

  const safeData = {
    ...registerForm,
    password: "",
    password_confirmation: "",
  };

  const parsed = RegisterShcema.safeParse(registerForm);
  if (!parsed.success) {
    return {
      ...prevState,
      errors: parsed.error.errors.map((err) => err.message),
      success: "",
      registeredEmail: undefined,
      data: safeData,
    };
  }

  try {
    const res = await fetch(
      `${API_URL}/auth/create-account`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...parsed.data,
          email: normalizedEmail,
        }),
      }
    );

    const json = await readJsonSafe(res);

    if (!res.ok) {
      return {
        ...prevState,
        errors: [
          getApiErrorMessage(json, "No se pudo crear la cuenta. Intenta más tarde."),
        ],
        success: "",
        registeredEmail: undefined,
        data: safeData,
      };
    }

    const parsedSuccess = SuccessSchema.safeParse(json);
    const successMessage = parsedSuccess.success
      ? parsedSuccess.data
      : "Cuenta creada correctamente. Revisa tu correo para confirmarla.";

    return {
      errors: [],
      success: successMessage,
      registeredEmail: normalizedEmail,
      data: {
        name: "",
        email: "",
        password: "",
        password_confirmation: "",
        subscriptionType: "",
        phone: "",
        country: "",
      },
    };
  } catch {
    return {
      ...prevState,
      errors: ["Error de conexión con el servidor"],
      success: "",
      registeredEmail: undefined,
      data: safeData,
    };
  }
}

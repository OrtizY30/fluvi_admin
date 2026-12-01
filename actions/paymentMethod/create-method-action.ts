"use server";

import { apiFetch, getApiErrorMessage, readJsonSafe } from "@/src/lib/api";
import { SuccessSchema } from "@/src/schemas";
import { revalidatePath } from "next/cache";

type ActionStateType = {
  errors: string[];
  success: string;
  data: {
    name: string;
  };
};

export async function createMethod(
  prevState: ActionStateType,
  formData: FormData
): Promise<ActionStateType> {
  const name = formData.get("name")?.toString().trim() || "";

  if (!name) {
    return {
      errors: ["El campo nombre es obligatorio"],
      success: "",
      data: {
        name,
      },
    };
  }

  const req = await apiFetch("/business/payment-method/", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      name,
    }),
  });

  const json = await readJsonSafe(req);

  if (!req.ok) {
    return {
      ...prevState,
      errors: [getApiErrorMessage(json, "Error al crear el método de pago")],
      success: "",
      data: {
        name,
      },
    };
  }

  revalidatePath("/admin/pedidos");
  const success = SuccessSchema.parse(json);

  return {
    ...prevState,
    errors: [],
    success,
    data: {
      name: "",
    },
  };
}

"use server";

import { apiFetch, getApiErrorMessage, readJsonSafe } from "@/src/lib/api";
import { SuccessSchema } from "@/src/schemas";
import { revalidatePath } from "next/cache";

export type MethodFormData = {
  name: string;
  type: string;
  accountValue: string;
  holderName: string;
  bankName: string;
  accountType: string;
  instructions: string;
};

type ActionStateType = {
  errors: string[];
  success: string;
  data: MethodFormData;
};

const read = (formData: FormData, key: string) => formData.get(key)?.toString().trim() || "";

/** Crea un método de pago o, si llega `id`, lo actualiza. */
export async function createMethod(prevState: ActionStateType, formData: FormData): Promise<ActionStateType> {
  const id = Number(read(formData, "id"));
  const data: MethodFormData = {
    name: read(formData, "name"),
    type: read(formData, "type") || "OTHER",
    accountValue: read(formData, "accountValue"),
    holderName: read(formData, "holderName"),
    bankName: read(formData, "bankName"),
    accountType: read(formData, "accountType"),
    instructions: read(formData, "instructions"),
  };

  if (!data.name) {
    return { errors: ["El campo nombre es obligatorio"], success: "", data };
  }

  const isEdit = Number.isInteger(id) && id > 0;
  const req = await apiFetch(isEdit ? `/business/payment-method/${id}` : "/business/payment-method/", {
    method: isEdit ? "PUT" : "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      ...data,
      accountValue: data.accountValue || null,
      holderName: data.holderName || null,
      bankName: data.bankName || null,
      accountType: data.accountType || null,
      instructions: data.instructions || null,
    }),
  });

  const json = await readJsonSafe(req);

  if (!req.ok) {
    return {
      ...prevState,
      errors: [getApiErrorMessage(json, "Error al guardar el método de pago")],
      success: "",
      data,
    };
  }

  revalidatePath("/admin/pedidos");
  const success = SuccessSchema.parse(json);

  return { ...prevState, errors: [], success, data };
}

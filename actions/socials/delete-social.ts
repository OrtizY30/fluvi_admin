"use server";

import { apiFetch, getApiErrorMessage, readJsonSafe } from "@/src/lib/api";
import { SuccessSchema } from "@/src/schemas";
import { revalidatePath } from "next/cache";

type ActionStateType = {
  errors: string[];
  success: string;
};

export async function deleteSocial(
  prevState: ActionStateType,
  formData: FormData
): Promise<ActionStateType> {
  const socialId = formData.get("id");

  if (!socialId) {
    return {
      errors: ["ID no proporcionado"],
      success: "",
    };
  }

  const req = await apiFetch(`/business/social/${socialId}`, {
    method: "DELETE",
  });
  const json = await readJsonSafe(req);
  if (!req.ok) {
    return {
      errors: [getApiErrorMessage(json, "Error al eliminar la red social")],
      success: "",
    };
  }

  const success = SuccessSchema.parse(json);
  revalidatePath("/admin");

  return {
    ...prevState,
    errors: [],
    success,
  };
}

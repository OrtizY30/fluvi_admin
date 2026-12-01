"use server";

import { apiFetch, getApiErrorMessage, readJsonSafe } from "@/src/lib/api";
import { Business, SuccessSchema } from "@/src/schemas";
import { revalidatePath } from "next/cache";

type ActionStateType = {
  errors: string[];
  success: string;
};

export async function updateProfile(
  prevState: ActionStateType,
  data: Partial<Business> & { timezone?: string }
): Promise<ActionStateType> {
  const req = await apiFetch("/profile", {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  const json = await readJsonSafe(req);

  if (!req.ok) {
    return {
      ...prevState,
      errors: [getApiErrorMessage(json, "Error al actualizar el perfil")],
      success: "",
    };
  }

  revalidatePath("/admin/productos");
  revalidatePath("/admin/setting-business");
  revalidatePath("/admin", "layout");
  const parsed = SuccessSchema.safeParse(json);
  const success = parsed.success ? parsed.data : "Tienda actualizada";

  return {
    ...prevState,
    errors: [],
    success,
  };
}

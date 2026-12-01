"use server";

import { apiFetch, getApiErrorMessage, readJsonSafe } from "@/src/lib/api";
import { DraftHorarySchema, SuccessSchema } from "@/src/schemas";
import { revalidatePath } from "next/cache";

type ActionStateType = {
  errors: string[];
  success: string;
  data: {
    day: string;
    openTime: string;
    closeTime: string;
  };
};

export async function updateHorary(
  horaryId: number,
  prevState: ActionStateType,
  formData: FormData
): Promise<ActionStateType> {
  const day = formData.get("day")?.toString() || "";
  const openTime = formData.get("openTime")?.toString() || "";
  const closeTime = formData.get("closeTime")?.toString() || "";

  const horary = DraftHorarySchema.safeParse({
    day,
    openTime,
    closeTime,
  });

  if (!horary.success) {
    const errors = horary.error.errors.map((err) => err.message);
    return {
      errors,
      success: "",
      data: {
        day,
        openTime,
        closeTime,
      },
    };
  }

  const req = await apiFetch(`/business/horary/${horaryId}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      day: horary.data.day,
      openTime: horary.data.openTime,
      closeTime: horary.data.closeTime,
    }),
  });

  const json = await readJsonSafe(req);

  if (!req.ok) {
    return {
      ...prevState,
      errors: [getApiErrorMessage(json, "Error al actualizar el horario")],
      success: "",
      data: {
        day,
        openTime,
        closeTime,
      },
    };
  }

  revalidatePath("/admin", "layout");
  const success = SuccessSchema.parse(json);

  return {
    ...prevState,
    errors: [],
    success,
    data: {
      day: horary.data.day,
      openTime: horary.data.openTime,
      closeTime: horary.data.closeTime,
    },
  };
}

"use server";

import { apiFetch, getApiErrorMessage, readJsonSafe } from "@/src/lib/api";
import { DraftBannerSchema, SuccessSchema } from "@/src/schemas";
import { revalidatePath } from "next/cache";

type ActionStateType = {
  errors: string[];
  success: string;
  data: {
    banner: string;
  };
};

export async function uploadBanner(
  prevState: ActionStateType,
  formData: FormData
): Promise<ActionStateType> {
  const banner = formData.get("banner")?.toString() || "";

  const bannerProfile = DraftBannerSchema.safeParse({
    banner,
    // Solo el formulario principal envía los segundos; «Eliminar» deja los que había.
    bannerDelaySeconds: formData.has("bannerDelaySeconds")
      ? formData.get("bannerDelaySeconds")?.toString()
      : undefined,
    bannerProductId: formData.has("bannerProductId")
      ? Number(formData.get("bannerProductId")) || null
      : undefined,
  });

  if (!bannerProfile.success) {
    const errors = bannerProfile.error.errors.map((err) => err.message);
    return {
      errors,
      success: "",
      data: {
        banner: "",
      },
    };
  }

  const req = await apiFetch("/profile/banner", {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      banner: bannerProfile.data.banner,
      bannerDelaySeconds: bannerProfile.data.bannerDelaySeconds,
      bannerProductId: bannerProfile.data.bannerProductId,
    }),
  });

  const json = await readJsonSafe(req);

  if (!req.ok) {
    return {
      ...prevState,
      errors: [getApiErrorMessage(json, "Error al actualizar el banner")],
      success: "",
      data: {
        banner: bannerProfile.data.banner || "",
      },
    };
  }

  revalidatePath("/admin/banner");
  const success = SuccessSchema.parse(json);

  return {
    ...prevState,
    errors: [],
    success,
    data: {
      banner: bannerProfile.data.banner || "",
    },
  };
}

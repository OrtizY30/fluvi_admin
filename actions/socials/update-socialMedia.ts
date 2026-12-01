"use server";

import { apiFetch, getApiErrorMessage, readJsonSafe } from "@/src/lib/api";
import {
  DraftSocialSchema,
  SocialMedia,
  SuccessSchema,
} from "@/src/schemas";
import { revalidatePath } from "next/cache";

type ActionStateType = {
  errors: string[];
  success: string;
  data: {
    instagram: string;
    facebook: string;
    tiktok: string;
    whatsapp: string;
  };
};

export async function updateSocial(
  socialId: SocialMedia["id"],
  prevState: ActionStateType,
  formData: FormData
): Promise<ActionStateType> {
  const instagram = formData.get("instagram")?.toString().trim() || "";
  const facebook = formData.get("facebook")?.toString().trim() || "";
  const tiktok = formData.get("tiktok")?.toString().trim() || "";
  const whatsapp = formData.get("whatsapp")?.toString().trim() || "";

  const social = DraftSocialSchema.safeParse({
    instagram,
    facebook,
    tiktok,
    whatsapp,
  });

  if (!social.success) {
    const errors = social.error.errors.map((err) => err.message);
    return {
      errors,
      success: "",
      data: {
        instagram,
        facebook,
        tiktok,
        whatsapp,
      },
    };
  }

  const req = await apiFetch(`/business/social/${socialId}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      instagram: social.data.instagram,
      facebook: social.data.facebook,
      tiktok: social.data.tiktok,
      whatsapp: social.data.whatsapp,
    }),
  });

  const json = await readJsonSafe(req);

  if (!req.ok) {
    return {
      ...prevState,
      errors: [
        getApiErrorMessage(json, "Error al actualizar las redes sociales"),
      ],
      success: "",
      data: {
        instagram,
        facebook,
        tiktok,
        whatsapp,
      },
    };
  }

  revalidatePath("/admin/productos");
  revalidatePath("/admin/setting-business");
  const success = SuccessSchema.parse(json);

  return {
    ...prevState,
    errors: [],
    success,
    data: {
      instagram: "",
      facebook: "",
      tiktok: "",
      whatsapp: "",
    },
  };
}

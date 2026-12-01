"use server";

import { apiFetch, getApiErrorMessage, readJsonSafe } from "@/src/lib/api";
import {
  Branch,
  PasswordValidationSchema,
  SuccessSchema,
} from "@/src/schemas";

type ActionStateType = {
  errors: string[];
  success: string;
};

export async function deleteBranch(
  branchId: Branch["id"],
  prevState: ActionStateType,
  formData: FormData
): Promise<ActionStateType> {
  const currentPassword = PasswordValidationSchema.safeParse(
    formData.get("password")
  );

  if (!currentPassword.success) {
    return {
      errors: currentPassword.error.issues.map((issue) => issue.message),
      success: "",
    };
  }

  const checkPasswordReq = await apiFetch("/auth/check-password", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      password: currentPassword.data,
    }),
  });
  const checkPasswordJson = await readJsonSafe(checkPasswordReq);

  if (!checkPasswordReq.ok) {
    return {
      errors: [
        getApiErrorMessage(checkPasswordJson, "Contraseña incorrecta"),
      ],
      success: "",
    };
  }

  const req = await apiFetch(`/business/branch/${branchId}`, {
    method: "DELETE",
  });
  const json = await readJsonSafe(req);
  if (!req.ok) {
    return {
      errors: [getApiErrorMessage(json, "Error al eliminar la sucursal")],
      success: "",
    };
  }

  const success = SuccessSchema.parse(json);

  return {
    ...prevState,
    errors: [],
    success,
  };
}

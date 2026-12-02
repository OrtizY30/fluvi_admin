"use server";

import { apiFetch, getApiErrorMessage, readJsonSafe } from "@/src/lib/api";
import { DraftBranchSchema, SuccessSchema } from "@/src/schemas";
import { revalidatePath } from "next/cache";

type ActionStateType = {
  errors: string[];
  success: string;
  data: {
    name: string;
    address: string;
    phone: string;
  };
};

export async function updateBranch(
  branchId: number,
  prevState: ActionStateType,
  formData: FormData
): Promise<ActionStateType> {
  const name = formData.get("name")?.toString() || "";
  const address = formData.get("address")?.toString() || "";
  const phone = formData.get("phone")?.toString() || "";

  const branch = DraftBranchSchema.safeParse({
    name,
    address,
    phone,
  });

  if (!branch.success) {
    const errors = branch.error.errors.map((err) => err.message);
    return {
      errors,
      success: "",
      data: {
        name,
        address,
        phone,
      },
    };
  }

  const req = await apiFetch(`/business/branch/${branchId}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      name: branch.data.name,
      address: branch.data.address,
      phone: branch.data.phone,
    }),
  });

  const json = await readJsonSafe(req);

  if (!req.ok) {
    return {
      ...prevState,
      errors: [
        getApiErrorMessage(json, "Error inesperado al actualizar la sucursal."),
      ],
      success: "",
      data: {
        name,
        address,
        phone,
      },
    };
  }

  revalidatePath("/admin/pedidos");
  revalidatePath("/admin/tiendas");
  revalidatePath("/admin/setting-business");
  const success = SuccessSchema.parse(json);

  return {
    ...prevState,
    errors: [],
    success,
    data: {
      name: "",
      address: "",
      phone: "",
    },
  };
}

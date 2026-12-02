"use client";

import { useRouter } from "next/navigation";
import { useActionState, useState } from "react";
import { Eye, EyeOff, Lock } from "lucide-react";
import { deleteBranch } from "@/actions/branch/delete-branch-action";
import { useActionFeedback } from "@/src/hooks/useActionFeedback";
import { Button, TextField } from "@/components/ui/fluvi";

type ConfirmDeleteBranch = {
  closedModal: () => void;
  branchId: number;
};

/** Cuerpo del diálogo de eliminar tienda (se confirma con la contraseña). */
export default function ConfirmDeleteBranch({
  closedModal,
  branchId,
}: ConfirmDeleteBranch) {
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();

  const deleteBranchWithId = deleteBranch.bind(null, branchId);
  const [state, dispatch, isPending] = useActionState(deleteBranchWithId, {
    errors: [],
    success: "",
  });

  useActionFeedback(state, {
    onSuccess: () => {
      closedModal();
      router.refresh();
    },
  });

  return (
    <form action={dispatch} noValidate className="flex flex-col gap-5">
      <div className="relative">
        <TextField
          id="password"
          name="password"
          label="Ingresa tu contraseña para confirmar"
          type={showPassword ? "text" : "password"}
          placeholder="*********"
          icon={<Lock className="size-4" />}
          autoComplete="current-password"
        />
        <button
          type="button"
          onClick={() => setShowPassword((show) => !show)}
          aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
          className="absolute bottom-[13px] right-3 cursor-pointer text-ink-secondary hover:text-ink"
        >
          {showPassword ? <Eye className="size-4" /> : <EyeOff className="size-4" />}
        </button>
      </div>
      <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
        <Button type="button" variant="secondary" onClick={closedModal} disabled={isPending}>
          Cancelar
        </Button>
        <Button type="submit" variant="danger" loading={isPending}>
          Eliminar tienda
        </Button>
      </div>
    </form>
  );
}

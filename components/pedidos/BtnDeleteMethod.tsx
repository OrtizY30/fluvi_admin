"use client";

import { deleteMethod } from "@/actions/paymentMethod/delete-method-action";
import { Methods } from "@/src/schemas";
import { Trash2 } from "lucide-react";
import React, { startTransition, useActionState } from "react";
import { useRouter } from "next/navigation";
import { useActionFeedback } from "@/src/hooks/useActionFeedback";

export default function BtnDeleteMethod({ methodId }: { methodId: Methods["id"] }) {
  const router = useRouter();
  const deleteMethodWithId = deleteMethod.bind(null, methodId);
  const [state, dispatch, isPending] = useActionState(deleteMethodWithId, {
    errors: [],
    success: "",
  });

  const handleClick = () => {
    startTransition(() => {
      dispatch();
    });
  };

  useActionFeedback(state, {
    onSuccess: () => {
      router.refresh();
    },
  });

  return (
    <button
      type="button"
      disabled={isPending}
      onClick={handleClick}
      aria-label="Eliminar método de pago"
      title="Eliminar"
      className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-md text-danger transition-colors hover:bg-danger-soft disabled:cursor-not-allowed disabled:opacity-50"
    >
      <Trash2 className="size-4" />
    </button>
  );
}

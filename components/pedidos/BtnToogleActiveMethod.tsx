"use client";

import { Methods } from "@/src/schemas";
import React, {
  startTransition,
  useActionState,
  useEffect,
  useRef,
  useState,
} from "react";
import { Wallet } from "lucide-react";
import { toogleActiveMethod } from "@/actions/paymentMethod/toogle-active-method-action";
import { useActionFeedback } from "@/src/hooks/useActionFeedback";
import { Badge, Switch } from "@/components/ui/fluvi";
import { PAYMENT_TYPE_INFO, maskValue } from "./paymentTypes";

export default function BtnToogleActiveMethod({ method }: { method: Methods }) {
  const [isChecked, setIsChecked] = useState(method.active);
  const previousCheckedRef = useRef(method.active);

  useEffect(() => {
    setIsChecked(method.active);
    previousCheckedRef.current = method.active;
  }, [method.active]);

  // Atamos la acción al ID del método
  const toggleWithId = toogleActiveMethod.bind(null, method.id);

  const [state, dispatch, isPending] = useActionState(toggleWithId, {
    errors: [],
    success: "",
  });

  useActionFeedback(state, {
    onError: () => {
      setIsChecked(previousCheckedRef.current);
    },
  });

  // UI optimista con cambio inmediato y luego dispatch
  const handleChange = () => {
    if (isPending) return;
    previousCheckedRef.current = isChecked;
    setIsChecked((prev) => !prev);
    startTransition(() => {
      dispatch();
    });
  };

  return (
    <div className="flex min-w-0 flex-1 items-center gap-3">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-sm bg-brand-soft text-brand-primary">
        <Wallet className="size-5" />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <span className="truncate text-sm font-bold capitalize text-ink">{method.name}</span>
          <Badge tone={isChecked ? "success" : "neutral"}>{isChecked ? "Activo" : "Inactivo"}</Badge>
        </div>
        <p className="truncate text-xs text-ink-secondary">
          {[
            PAYMENT_TYPE_INFO[method.type]?.label,
            method.accountValue ? maskValue(method.accountValue) : PAYMENT_TYPE_INFO[method.type]?.valueRequired ? "Falta el número o la llave" : "",
          ]
            .filter(Boolean)
            .join(" · ")}
        </p>
      </div>
      <Switch
        checked={isChecked}
        onChange={handleChange}
        disabled={isPending}
        tone="success"
        aria-label={`${isChecked ? "Desactivar" : "Activar"} ${method.name}`}
      />
    </div>
  );
}

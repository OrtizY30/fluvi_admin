import { Methods } from "@/src/schemas";
import React, {
  startTransition,
  useActionState,
  useEffect,
  useRef,
  useState,
} from "react";
import { toogleActiveMethod } from "@/actions/paymentMethod/toogle-active-method-action";
import { useActionFeedback } from "@/src/hooks/useActionFeedback";

export default function BtnToogleActiveMethod({ method }: { method: Methods }) {
  const [isChecked, setIsChecked] = useState(method.active);
  const previousCheckedRef = useRef(method.active);

  useEffect(() => {
    setIsChecked(method.active);
    previousCheckedRef.current = method.active;
  }, [method.active]);

  // 🔧 Atamos la acción al ID del método
  const toggleWithId = toogleActiveMethod.bind(null, method.id);

  // 🔧 useActionState para controlar estado del action
  const [state, dispatch, isPending] = useActionState(toggleWithId, {
    errors: [],
    success: "",
  });

  useActionFeedback(state, {
    onError: () => {
      setIsChecked(previousCheckedRef.current);
    },
  });

  // 🔧 Optimistic UI con cambio inmediato y luego dispatch
  const handleChange = () => {
    if (isPending) return;
    previousCheckedRef.current = isChecked;
    setIsChecked((prev) => !prev);
    startTransition(() => {
      dispatch(); // 🔧 hace el request al backend
    });
  };
  return (
  

    <label key={method.id} className="flex cursor-pointe w-full justify-between items-center">
      <span className="capitalize font-bold text-gray-700 text-md">
        {method.name}
      </span>
      <div>

      <input
      disabled={isPending}
        type="checkbox"
        value={method.name}
        checked={isChecked}
        onChange={handleChange}
        className="peer w-5 h-5 r accent-blue-700"
        />
        </div>
    </label>
        
  );
}

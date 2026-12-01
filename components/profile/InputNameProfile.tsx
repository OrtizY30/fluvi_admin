import { updateProfile } from "@/actions/profile/update-profile-action";
import { Business } from "@/src/schemas";
import { TextField } from "@mui/material";
import React, {
  startTransition,
  useActionState,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { useActionFeedback } from "@/src/hooks/useActionFeedback";

export default function InputNameProfile({ name }: { name: Business["name"] }) {
  const [formData, setFormData] = useState({
    name: "",
  });

  useEffect(() => {
    setFormData({ name: name! });
  }, [name]);

  const [state, dispatch] = useActionState(updateProfile, {
    success: "",
    errors: [],
  });

  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  useActionFeedback(state);

  // 🔥 Manejar cambios con debounce
  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const { name, value } = e.target;

      const parsedValue: string | null = value;

      // actualizar el formData local
      setFormData((prev) => ({
        ...prev,
        [name]: parsedValue,
      }));

      // limpiar debounce previo
      if (debounceRef.current) clearTimeout(debounceRef.current);

      // disparar el update al backend con el campo cambiado
      debounceRef.current = setTimeout(() => { 
        startTransition(() => {
          if (parsedValue !== "") {
            // solo mando si hay valor
            dispatch({ [name]: parsedValue });
          }
        });
      }, 1000);
    },
    [dispatch]
  );

  return (
    <div className="w-full max-w-sm sm:max-w-md">
      <TextField
        name="name"
        onChange={handleChange}
        id="standard-basic"
        label="Nombre del restaurante"
        variant="standard"
        value={formData.name ?? ""}
        className="w-full"
        sx={{
          mb: 0,
          background: "transparent",
          "& .MuiInputBase-root": {
            color: "#1e293b",
            "&:before": {
              borderBottomColor: "#cbd5e1",
            },
            "&:hover:not(.Mui-disabled):before": {
              borderBottomColor: "#94a3b8",
            },
            "&:after": {
              borderBottomColor: "#E20A33",
            }
          },
          "& .MuiInputBase-input": {
            fontWeight: 800,
            fontSize: { xs: "1.1rem", md: "1.35rem" },
            color: "#1e293b",
            padding: "4px 0",
            letterSpacing: "-0.015em",
          },
          "& .MuiInputLabel-root": {
            fontWeight: 600,
            color: "#94a3b8",
            fontSize: { xs: "0.75rem", md: "0.85rem" },
            "&.Mui-focused": {
              color: "#E20A33",
            }
          },
        }}
      />
    </div>
  );
}

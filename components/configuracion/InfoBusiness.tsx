"use client";

import { Branch } from "@/src/schemas";
import { useBusinessStore } from "@/store/useBusinessStore";
import { useUserStore } from "@/store/useUserStore";
import { TextField } from "@mui/material";
import BtnEditStore from "./BtnEditStore";
import BtnEditHorary from "./BtnEditHorary";
import BtnEditSocialMedia from "./BtnEditSocialMedia";
import { FluviToast } from "../ui/FluviToast";
import { toast } from "react-toastify";
import {
  startTransition,
  useActionState,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { updateProfile } from "@/actions/profile/update-profile-action";
import { Globe, Store } from "lucide-react";
import { useActionFeedback } from "@/src/hooks/useActionFeedback";

const DEFAULT_TIMEZONE = "America/Bogota";

const TIMEZONE_OPTIONS = [
  { value: "America/Bogota", label: "Bogotá, Colombia (America/Bogota)" },
  { value: "America/Mexico_City", label: "Ciudad de México, México (America/Mexico_City)" },
  { value: "America/Lima", label: "Lima, Perú (America/Lima)" },
  { value: "America/Guayaquil", label: "Guayaquil, Ecuador (America/Guayaquil)" },
  { value: "America/Santiago", label: "Santiago, Chile (America/Santiago)" },
  {
    value: "America/Argentina/Buenos_Aires",
    label: "Buenos Aires, Argentina (America/Argentina/Buenos_Aires)",
  },
  { value: "America/Panama", label: "Panamá (America/Panama)" },
  {
    value: "America/Santo_Domingo",
    label: "Santo Domingo, Rep. Dominicana (America/Santo_Domingo)",
  },
  { value: "America/Caracas", label: "Caracas, Venezuela (America/Caracas)" },
  { value: "America/New_York", label: "Nueva York, EE. UU. (America/New_York)" },
  { value: "Europe/Madrid", label: "Madrid, España (Europe/Madrid)" },
] as const;

type ContentTiendaProps = {
  branches?: Branch[];
};

export default function InfoBusiness({ branches }: ContentTiendaProps) {
  const business = useBusinessStore((state) => state.business);
  const setTimezone = useBusinessStore((state) => state.setTimezone);
  const [formData, setFormData] = useState({
    name: business?.name || "",
    description: business?.description || "",
  });
  const [selectedTimezone, setSelectedTimezone] = useState<string>(
    business?.timezone || DEFAULT_TIMEZONE
  );
  const [savingTimezone, setSavingTimezone] = useState(false);

  // sincronizar formData cuando cambie business
  useEffect(() => {
    if (!business) return;

    setFormData({
      name: business.name || "",
      description: business.description || "",
    });
    setSelectedTimezone(business.timezone || DEFAULT_TIMEZONE);
  }, [business]);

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

  const handleTimezoneChange = async (
    e: React.ChangeEvent<HTMLSelectElement>
  ) => {
    const nextTimezone = e.target.value;
    const previousTimezone = selectedTimezone;
    setSelectedTimezone(nextTimezone);
    setSavingTimezone(true);

    try {
      const result = await updateProfile(
        { errors: [], success: "" },
        { timezone: nextTimezone }
      );

      if (result.errors?.length) {
        setSelectedTimezone(previousTimezone);
        result.errors.forEach((error) =>
          toast.error(<FluviToast type="error" msg={error} />)
        );
        return;
      }

      setTimezone(nextTimezone);
      const currentUser = useUserStore.getState().user;
      if (currentUser?.business) {
        useUserStore.getState().setUser({
          ...currentUser,
          business: {
            ...currentUser.business,
            ...({ timezone: nextTimezone } as Partial<typeof currentUser.business>),
          },
        });
      }

      toast.success(
        <FluviToast
          type="success"
          msg={result.success || "Zona horaria actualizada"}
        />
      );
    } catch {
      setSelectedTimezone(previousTimezone);
      toast.error(
        <FluviToast
          type="error"
          msg="No se pudo actualizar la zona horaria"
        />
      );
    } finally {
      setSavingTimezone(false);
    }
  };

  const hasCurrentOption = TIMEZONE_OPTIONS.some(
    (opt) => opt.value === selectedTimezone
  );
  
  return (
    <div className="w-full md:p-6 p-2 bg-white mx-auto space-y-3 border md:rounded-xl border-gray-200  md:shadow-md">
      <div className="flex items-center gap-2 text-gray-800">
        <Store strokeWidth={2} />
        <h1 className="font-black text-xl">Informacion del Negocio</h1>
      </div>

      <div className="p-2 md:px-10 py-3 flex md:flex-row flex-col items-center text-gray-800 border-b border-gray-200">
        <p className="w-full font-semibold">Nombre del negocio</p>
        <TextField
          name="name"
          value={formData.name}
          onChange={handleChange}
          className="w-full"
          id="outlined-basic"
          variant="outlined"
          size="small"
          sx={{
            "& .MuiOutlinedInput-root": {
              borderRadius: 4, // aquí se aplica el borderRadius al input
            },
          }}
        />
        {/* <InputNameProfile name={business!.name} /> */}
      </div>

      <div className="p-2 md:px-10 py-3 flex md:flex-row flex-col items-center text-gray-800 border-b border-gray-200">
        <p className="w-full font-semibold">Descripción del negocio</p>
        <TextField
          name="description"
          value={formData.description}
          onChange={handleChange}
          className="w-full"
          multiline
          rows={4}
          id="outlined-basic"
          variant="outlined"
          size="small"
          sx={{
            "& .MuiOutlinedInput-root": {
              borderRadius: 4, // aquí se aplica el borderRadius al input
            },
          }}
        />
        {/* <InputNameProfile name={business!.name} /> */}
      </div>

      {/* Contenedor de tiendas */}
      <div className="p-2 md:px-10 text-gray-800 py-3 flex items-center border-b border-gray-200">
        <p className="w-full font-semibold">Tiendas</p>
        <div className="flex flex-col justify-end gap-4  w-full">
          {branches && branches.length > 0 ? (
            branches.map((branch) => (
              <div className="flex items-center " key={branch.id}>
                <p className="text-xs text-gray-600">{branch.name}</p>
              </div>
            ))
          ) : (
            <p className="text-gray-500 text-xs">
              No tienes tiendas disponibles
            </p>
          )}
        </div>
        <BtnEditStore />
      </div>

      {/* Contenedor de horario */}
      <div className="p-2 md:px-10 text-gray-800 py-3 flex items-center border-b border-gray-200">
        <p className="w-full font-semibold">Horario de atención</p>
        <BtnEditHorary />
      </div>

      {/* Contenedor de zona horaria */}
      <div className="p-2 md:px-10 py-3 flex md:flex-row flex-col md:items-center gap-2 text-gray-800 border-b border-gray-200">
        <div className="w-full">
          <label
            htmlFor="business-timezone"
            className="font-semibold flex items-center gap-2"
          >
            <Globe className="size-4 text-gray-500" />
            Zona horaria
          </label>
          <p className="text-xs text-gray-500 mt-0.5">
            Se usa para horarios de atención y reportes financieros diarios.
          </p>
        </div>
        <div className="w-full">
          <select
            id="business-timezone"
            name="timezone"
            value={selectedTimezone}
            onChange={handleTimezoneChange}
            disabled={savingTimezone}
            className="w-full border border-gray-300 bg-white rounded-2xl px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-brand-primary disabled:opacity-60"
          >
            {!hasCurrentOption && selectedTimezone && (
              <option value={selectedTimezone}>{selectedTimezone}</option>
            )}
            {TIMEZONE_OPTIONS.map((tz) => (
              <option key={tz.value} value={tz.value}>
                {tz.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Contenedor de Redes Sociales */}
      <div className="p-2 md:px-10 text-gray-800 py-3 flex items-center border-b border-gray-200">
        <p className="w-full font-semibold">Redes sociales</p>
        <BtnEditSocialMedia />
      </div>
    </div>
  );
}

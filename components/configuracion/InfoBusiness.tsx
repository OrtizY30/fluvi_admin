"use client";

import Link from "next/link";
import { Branch } from "@/src/schemas";
import { useBusinessStore } from "@/store/useBusinessStore";
import { useUserStore } from "@/store/useUserStore";
import { useHorariesStore } from "@/store/useHorariesStore";
import BtnEditStore from "./BtnEditStore";
import ImageProfileUpload from "../profile/ImageProfileUpload";
import LogoProfileUpload from "../profile/LogoProfileUpload";
import HoraryForm from "../horary/HoraryForm";
import SocialMediaForm from "../sociales/SocialMediaForm";
import { FluviToast } from "../ui/FluviToast";
import { toast } from "@/src/lib/toast";
import { startTransition, useActionState, useCallback, useEffect, useRef, useState } from "react";
import { updateProfile } from "@/actions/profile/update-profile-action";
import { ArrowRight, Check, Globe, Loader2, MapPin } from "lucide-react";
import { useActionFeedback } from "@/src/hooks/useActionFeedback";
import { Badge, Card, PageHeader, TextAreaField, TextField } from "@/components/ui/fluvi";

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
  // Portada y logo vienen del negocio de la sesión (igual que en Productos).
  const identity = useUserStore((state) => state.user?.business);
  const setTimezone = useBusinessStore((state) => state.setTimezone);
  const horaries = useHorariesStore((state) => state.horaries);
  const [formData, setFormData] = useState({
    name: business?.name || "",
    description: business?.description || "",
  });
  const [selectedTimezone, setSelectedTimezone] = useState<string>(business?.timezone || DEFAULT_TIMEZONE);
  const [savingTimezone, setSavingTimezone] = useState(false);
  // true mientras el usuario escribe y aún no se dispara el autoguardado (debounce)
  const [typing, setTyping] = useState(false);

  // sincronizar formData cuando cambie business
  useEffect(() => {
    if (!business) return;

    setFormData({
      name: business.name || "",
      description: business.description || "",
    });
    setSelectedTimezone(business.timezone || DEFAULT_TIMEZONE);
  }, [business]);

  const [state, dispatch, isPending] = useActionState(updateProfile, {
    success: "",
    errors: [],
  });

  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  useActionFeedback(state);

  // Autoguardado con debounce
  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const { name, value } = e.target;

      const parsedValue: string | null = value;

      setFormData((prev) => ({
        ...prev,
        [name]: parsedValue,
      }));

      if (debounceRef.current) clearTimeout(debounceRef.current);
      setTyping(true);

      debounceRef.current = setTimeout(() => {
        setTyping(false);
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

  const handleTimezoneChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    const nextTimezone = e.target.value;
    const previousTimezone = selectedTimezone;
    setSelectedTimezone(nextTimezone);
    setSavingTimezone(true);

    try {
      const result = await updateProfile({ errors: [], success: "" }, { timezone: nextTimezone });

      if (result.errors?.length) {
        setSelectedTimezone(previousTimezone);
        result.errors.forEach((error) => toast.error(<FluviToast type="error" msg={error} />));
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

      toast.success(<FluviToast type="success" msg={result.success || "Zona horaria actualizada"} />);
    } catch {
      setSelectedTimezone(previousTimezone);
      toast.error(<FluviToast type="error" msg="No se pudo actualizar la zona horaria" />);
    } finally {
      setSavingTimezone(false);
    }
  };

  const hasCurrentOption = TIMEZONE_OPTIONS.some((opt) => opt.value === selectedTimezone);

  const saving = typing || isPending || savingTimezone;
  const saveStatus = saving ? (
    <Badge tone="neutral" dot={false}>
      <Loader2 className="size-3 animate-spin" /> Guardando…
    </Badge>
  ) : state.errors.length > 0 ? (
    <Badge tone="danger">No se pudieron guardar los cambios</Badge>
  ) : state.success ? (
    <Badge tone="success" dot={false}>
      <Check className="size-3" /> Cambios guardados
    </Badge>
  ) : null;

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        breadcrumb={{ label: "Configuración" }}
        title="Información del negocio"
        subtitle="Los datos que tus clientes ven en tu menú. Los cambios se guardan automáticamente."
        actions={saveStatus}
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="flex flex-col gap-5 lg:col-span-2">
          <Card title="Identidad" description="Así se presenta tu negocio en el menú.">
            <div className="flex flex-col gap-4">
              {/* Portada y logo: se guardan solos al subirlos (mismos componentes que Productos). */}
              <div>
                <p className="mb-1.5 text-[13px] font-bold text-ink">Portada y logo</p>
                <div className="relative">
                  <div className="relative h-40 w-full overflow-hidden rounded-md bg-surface-muted sm:h-48">
                    <ImageProfileUpload image={identity?.image} />
                  </div>
                  <div className="absolute -bottom-10 left-4 z-10">
                    <LogoProfileUpload image={identity?.logo} />
                  </div>
                </div>
                <p className="mt-14 pl-36 text-xs text-ink-secondary md:pl-40">
                  La portada va arriba en tu menú (horizontal, 16:9). El logo, cuadrado y con fondo. Toca la
                  cámara para cambiarlos.
                </p>
              </div>
              <TextField
                label="Nombre del negocio"
                name="name"
                value={formData.name}
                onChange={handleChange}
              />
              <TextAreaField
                label="Descripción del negocio"
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={4}
                help={`${formData.description.length} caracteres`}
              />
            </div>
          </Card>

          <Card
            title="Horario de atención"
            description="Activa los días que abres y define tus horas."
            actions={
              <div className="flex items-center gap-2">
                <Globe className="size-4 text-ink-secondary" />
                <label htmlFor="business-timezone" className="sr-only">
                  Zona horaria
                </label>
                <select
                  id="business-timezone"
                  name="timezone"
                  value={selectedTimezone}
                  onChange={handleTimezoneChange}
                  disabled={savingTimezone}
                  title="Zona horaria: se usa para horarios de atención y reportes financieros diarios"
                  className="h-9 max-w-56 rounded-sm border border-line-strong bg-surface-card px-2 text-xs font-semibold text-ink shadow-soft focus:border-brand-primary focus:shadow-focus focus:outline-none disabled:opacity-60"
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
            }
          >
            {horaries && horaries.length > 0 ? (
              <div className="flex flex-col">
                {horaries.map((horary) => (
                  <HoraryForm key={horary.id} horary={horary} />
                ))}
              </div>
            ) : (
              <p className="text-sm text-ink-secondary">Aún no hay horarios configurados.</p>
            )}
          </Card>
        </div>

        <div className="flex flex-col gap-5">
          <Card title="Tiendas">
            <div className="flex flex-col">
              {branches && branches.length > 0 ? (
                branches.map((branch) => (
                  <div
                    key={branch.id}
                    className="flex items-center justify-between gap-3 border-b border-line py-3 first:pt-0 last:border-0"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-ink">{branch.name}</p>
                      {branch.address && (
                        <p className="flex items-center gap-1 truncate text-xs text-ink-secondary">
                          <MapPin className="size-3 shrink-0" />
                          {branch.address}
                        </p>
                      )}
                    </div>
                    <BtnEditStore branch={branch} />
                  </div>
                ))
              ) : (
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm text-ink-secondary">Aún no tienes tiendas.</p>
                  <BtnEditStore label="Agregar" />
                </div>
              )}
            </div>
            <Link
              href="/admin/tiendas"
              className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-ink-secondary hover:text-ink"
            >
              Gestionar en Pedidos › Tiendas <ArrowRight className="size-3.5" />
            </Link>
          </Card>

          <Card title="Redes sociales" description="Se muestran como botones en tu menú.">
            <SocialMediaForm />
          </Card>
        </div>
      </div>
    </div>
  );
}

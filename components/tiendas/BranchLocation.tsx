"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Crosshair, MapPin, MapPinOff } from "lucide-react";
import { saveBranchLocation } from "@/actions/delivery/delivery-actions";
import DialogShell from "@/components/inventory/DialogShell";
import { Badge, Button, TextField } from "@/components/ui/fluvi";
import { toast } from "@/src/lib/toast";
import type { Branch } from "@/src/schemas";

type Point = { latitude: number; longitude: number };

const valid = (lat: number, lng: number) =>
  Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180 && !(lat === 0 && lng === 0);

/**
 * Lee coordenadas de lo que pegue el usuario: "10.98, -74.80", un enlace largo de Google Maps
 * (…/@10.98,-74.80,17z, ?q=10.98,-74.80, !3d10.98!4d-74.80) o de OpenStreetMap (#map=17/10.98/-74.80).
 */
export function parseCoordinates(input: string): Point | null {
  const t = input.trim();
  const patterns = [
    /!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/,
    /@(-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)/,
    /[?&](?:q|query|ll|destination)=(-?\d+(?:\.\d+)?)(?:,|%2C)\s*(-?\d+(?:\.\d+)?)/i,
    /map=\d+\/(-?\d+(?:\.\d+)?)\/(-?\d+(?:\.\d+)?)/,
    /^(-?\d+(?:\.\d+)?)\s*[,;\s]\s*(-?\d+(?:\.\d+)?)$/,
  ];
  for (const re of patterns) {
    const m = re.exec(t);
    if (m) {
      const lat = Number(m[1]);
      const lng = Number(m[2]);
      if (valid(lat, lng)) return { latitude: lat, longitude: lng };
    }
  }
  return null;
}

/** Mapa de vista previa gratuito (OpenStreetMap, sin llave). */
function MapPreview({ p }: { p: Point }) {
  const d = 0.004;
  const bbox = [p.longitude - d, p.latitude - d, p.longitude + d, p.latitude + d].join(",");
  return (
    <iframe
      title="Vista previa de la ubicación"
      className="h-48 w-full rounded-md border border-line"
      loading="lazy"
      src={`https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${p.latitude},${p.longitude}`}
    />
  );
}

export function BranchLocationBadge({ branch }: { branch: Branch }) {
  const has = branch.latitude != null && branch.longitude != null;
  return (
    <Badge tone={has ? "success" : "warning"} className="mt-1">
      {has ? "Ubicación lista" : "Sin ubicación"}
    </Badge>
  );
}

/**
 * Botón "Ubicación" de cada tienda: guarda las coordenadas que se usan para calcular el domicilio
 * por distancia. Sin APIs pagas: ubicación del navegador o coordenadas/enlace pegados.
 */
export default function BranchLocation({ branch }: { branch: Branch }) {
  const router = useRouter();
  const initial = branch.latitude != null && branch.longitude != null ? { latitude: branch.latitude, longitude: branch.longitude } : null;
  const [open, setOpen] = useState(false);
  const [point, setPoint] = useState<Point | null>(initial);
  const [text, setText] = useState(initial ? `${initial.latitude}, ${initial.longitude}` : "");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState<"" | "locating" | "saving">("");

  const onText = (v: string) => {
    setText(v);
    if (!v.trim()) {
      setPoint(null);
      setError("");
      return;
    }
    const p = parseCoordinates(v);
    setPoint(p);
    setError(
      p
        ? ""
        : /goo\.gl|maps\.app/.test(v)
          ? "Los enlaces cortos de Google Maps no traen las coordenadas. Abre el enlace y copia el que aparece en la barra del navegador, o toca el punto en el mapa y copia los números."
          : "No encontramos coordenadas. Ejemplo: 10.9878, -74.7889"
    );
  };

  const useMyLocation = () => {
    if (!navigator.geolocation) {
      setError("Tu navegador no permite obtener la ubicación.");
      return;
    }
    setBusy("locating");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const p = { latitude: Number(pos.coords.latitude.toFixed(6)), longitude: Number(pos.coords.longitude.toFixed(6)) };
        setPoint(p);
        setText(`${p.latitude}, ${p.longitude}`);
        setError(pos.coords.accuracy > 200 ? `Ubicación aproximada (±${Math.round(pos.coords.accuracy)} m). Revisa el mapa antes de guardar.` : "");
        setBusy("");
      },
      () => {
        setError("No pudimos obtener tu ubicación. Revisa el permiso del navegador o pega las coordenadas.");
        setBusy("");
      },
      { enableHighAccuracy: true, timeout: 15000 }
    );
  };

  const save = async (value: Point | null) => {
    setBusy("saving");
    const res = await saveBranchLocation(branch.id, value);
    setBusy("");
    if (!res.ok) {
      toast.error(res.error);
      return;
    }
    toast.success(res.message);
    setOpen(false);
    router.refresh();
  };

  return (
    <>
      <Button variant="secondary" size="sm" icon={<MapPin className="size-4" />} onClick={() => setOpen(true)}>
        Ubicación
      </Button>
      <DialogShell
        open={open}
        onClose={() => !busy && setOpen(false)}
        disableClose={!!busy}
        width={520}
        icon={<MapPin className="size-5" />}
        title={`Ubicación de ${branch.name}`}
        description="Se usa para calcular el valor del domicilio según la distancia al cliente."
      >
        <div className="flex flex-col gap-4">
          <Button
            variant="secondary"
            icon={<Crosshair className="size-4" />}
            onClick={useMyLocation}
            loading={busy === "locating"}
            disabled={!!busy}
          >
            Usar mi ubicación actual (si estás en la tienda)
          </Button>
          <TextField
            label="O pega las coordenadas o el enlace de Google Maps"
            placeholder="10.9878, -74.7889"
            value={text}
            onChange={(e) => onText(e.target.value)}
            help="En Google Maps, mantén presionado el punto de tu tienda y copia los números que aparecen."
            error={error && !point ? error : undefined}
          />
          {error && point ? <p className="text-xs font-semibold text-warning">{error}</p> : null}
          {point ? <MapPreview p={point} /> : null}
          <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:items-center sm:justify-end">
            {initial ? (
              <Button
                variant="secondary"
                icon={<MapPinOff className="size-4" />}
                onClick={() => save(null)}
                disabled={!!busy}
                className="sm:mr-auto"
              >
                Quitar ubicación
              </Button>
            ) : null}
            <Button variant="secondary" onClick={() => setOpen(false)} disabled={!!busy}>
              Cancelar
            </Button>
            <Button onClick={() => point && save(point)} disabled={!point || !!busy} loading={busy === "saving"}>
              Guardar ubicación
            </Button>
          </div>
        </div>
      </DialogShell>
    </>
  );
}

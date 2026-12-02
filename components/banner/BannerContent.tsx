"use client";

import React, { useEffect, useState } from "react";
import { Info, Save } from "lucide-react";
import BannerImageForm from "./BannerImageForm";
import BannerPhone from "./BannerPhone";
import HeaderBanner from "./HeaderBanner";
import { useUserStore } from "@/store/useUserStore";
import { Button } from "@/components/ui/fluvi";

export default function BannerContent() {
  const user = useUserStore((state) => state.user);
  const business = user?.business;
  const [imageUrl, setImageUrl] = useState("");

  // Cuando cambia el banner del negocio, actualiza imageUrl
  useEffect(() => {
    if (business?.banner) {
      setImageUrl(business.banner);
    }
  }, [business?.banner]);

  const savedBanner = business?.banner || "";

  return (
    <>
      <HeaderBanner
        actions={
          // Envía el formulario "banner-form" (misma server action uploadBanner de siempre)
          <Button
            type="submit"
            form="banner-form"
            variant="primary"
            disabled={!imageUrl || imageUrl === savedBanner}
            icon={<Save className="size-4" strokeWidth={2} />}
          >
            Guardar banner
          </Button>
        }
      />

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex min-w-0 flex-col gap-5">
          {/* ¿Para qué sirve? */}
          <div className="flex items-start gap-3 rounded-lg border border-info/20 bg-info-soft p-4">
            <Info className="mt-0.5 size-5 shrink-0 text-info" strokeWidth={2} />
            <div className="text-[13px] text-info">
              <p className="font-bold">¿Para qué sirve el banner?</p>
              <p className="mt-1">
                Es una imagen vertical que tus clientes ven al abrir tu menú digital. Úsala para destacar
                promociones, el plato del día, horarios especiales o eventos.
              </p>
            </div>
          </div>

          <BannerImageForm imageUrl={imageUrl} setImageUrl={setImageUrl} />
        </div>

        {/* Vista previa del banner en el teléfono */}
        <BannerPhone imageUrl={imageUrl} />
      </div>
    </>
  );
}

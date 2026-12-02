import React, { useActionState, useEffect, useState } from "react";
import { useSocialStore } from "@/store/useSocialStore";
import { updateSocial } from "@/actions/socials/update-socialMedia";
import { Facebook, Instagram } from "lucide-react";
import { PiTiktokLogo, PiWhatsappLogo } from "react-icons/pi";
import PhoneInput from "react-phone-number-input";
import "react-phone-number-input/style.css";
import { CountryCode, E164Number } from "libphonenumber-js/core";
import { useActionFeedback } from "@/src/hooks/useActionFeedback";
import { Button, TextField } from "@/components/ui/fluvi";

type SocialMediaFormProps = {
  setOpen?: () => void;
};

/**
 * Formulario de redes sociales. Los valores se guardan como enlace completo
 * (el menú los usa directamente como href), por eso el "prefijo" es el ícono de la red.
 */
export default function SocialMediaForm({ setOpen }: SocialMediaFormProps) {
  const [country, setCountry] = useState<CountryCode | undefined>();
  const socialMedia = useSocialStore((state) => state.socialMedia);
  const [phone, setPhone] = useState<E164Number | undefined>(undefined);
  // Se inicializa con el store para que los defaultValue de los inputs tengan el valor real.
  const [formData, setFormData] = useState(() => ({
    instagram: socialMedia?.instagram || "",
    facebook: socialMedia?.facebook || "",
    tiktok: socialMedia?.tiktok || "",
    whatsapp: socialMedia?.whatsapp || "",
  }));

  useEffect(() => {
    if (socialMedia) {
      setFormData({
        instagram: socialMedia.instagram || "",
        facebook: socialMedia.facebook || "",
        tiktok: socialMedia.tiktok || "",
        whatsapp: socialMedia.whatsapp || "",
      });
    }
    if (formData.whatsapp) {
      setPhone(formData.whatsapp as E164Number);
    }
  }, [socialMedia, formData.whatsapp]);

  useEffect(() => {
    // Ejemplo: navigator.language devuelve "es-CO" en Colombia
    const lang = navigator.language.split("-")[1]; // "CO"
    if (lang) {
      setCountry(lang.toUpperCase() as CountryCode);
    }
  }, []);

  const updateSocialMediaWithId = updateSocial.bind(null, socialMedia.id);
  const [state, dispatch, isPending] = useActionState(updateSocialMediaWithId, {
    errors: [],
    success: "",
    data: formData,
  });

  useActionFeedback(state, {
    onSuccess: () => {
      setOpen?.();
    },
  });

  return (
    <form action={dispatch} className="flex w-full flex-col gap-4">
      <div className="flex w-full flex-col gap-1.5">
        <label className="text-[13px] font-bold text-ink">WhatsApp</label>
        <div className="flex h-11 items-center gap-2 rounded-sm border border-line-strong bg-surface-card px-3 shadow-soft focus-within:border-brand-primary focus-within:shadow-focus">
          <PiWhatsappLogo className="size-4 shrink-0 text-ink-disabled" />
          <PhoneInput
            name="whatsapp" // Muy importante para server action
            defaultCountry={country}
            international
            value={phone?.replace(/\s+/g, "") || ""}
            onChange={setPhone}
            className="w-full text-sm text-ink [&_input]:bg-transparent [&_input]:outline-none"
          />
        </div>
      </div>
      <TextField
        name="instagram"
        label="Instagram"
        defaultValue={formData.instagram}
        placeholder="https://instagram.com/tu-negocio"
        prefix={<Instagram className="size-4" />}
      />
      <TextField
        name="facebook"
        label="Facebook"
        defaultValue={formData.facebook}
        placeholder="https://facebook.com/tu-negocio"
        prefix={<Facebook className="size-4" />}
      />
      <TextField
        name="tiktok"
        label="TikTok"
        defaultValue={formData.tiktok}
        placeholder="https://tiktok.com/@tu-negocio"
        prefix={<PiTiktokLogo className="size-4" />}
      />

      <Button type="submit" loading={isPending} fullWidth>
        Guardar redes
      </Button>
    </form>
  );
}

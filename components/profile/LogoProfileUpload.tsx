"use client";

import { updateProfile } from "@/actions/profile/update-profile-action";

import { getImagetPath } from "@/src/utils";
import { Camera } from "lucide-react";
import { CldUploadWidget } from "next-cloudinary";
import Image from "next/image";
import {
  startTransition,
  useActionState,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { Business } from "@/src/schemas";
import ModalChangeLogo from "./ModalChangeLogo";
import { useActionFeedback } from "@/src/hooks/useActionFeedback";

export default function LogoProfileUpload({
  image,
}: {
  image: Business["logo"];
}) {
  const [imageUrl, setImageUrl] = useState("");
  const [openDialog, setOpenDialog] = useState(false);

  const handleClickOpen = () => {
    setOpenDialog(true);
  };

  const handleClose = () => {
    setOpenDialog(false);
  };

  useEffect(() => {
    if (image) setImageUrl(getImagetPath(image));
  }, [image]);

  const [state, dispatch, isPending] = useActionState(updateProfile, {
    success: "",
    errors: [],
  });

  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  useActionFeedback(state);

  // 🔥 Manejar cambios con debounce
  const handleChange = useCallback(
    (url: string | null) => {
      if (debounceRef.current) clearTimeout(debounceRef.current);

      debounceRef.current = setTimeout(() => {
        startTransition(() => {
          dispatch({ logo: url ?? "" }); // 👈 si url es null, se manda vacío
        });
      }, 1000);
    },
    [dispatch]
  );

  return (
    <CldUploadWidget
      uploadPreset="Fluvi-app"
      options={{
        maxFiles: 1,
        multiple: false, // importante
        cropping: true, // ✅ Activa recorte
        croppingAspectRatio: 1, // Opcional: 1 = cuadrado
        showSkipCropButton: false, // Opsources: ["local", "url", "camera"],
      }}
      onSuccess={(result, { widget }) => {
        if (result.event === "success") {
          widget.close();
          if (
            result.info &&
            typeof result.info === "object" &&
            "secure_url" in result.info
          ) {
            const url = (result.info as { secure_url: string }).secure_url;
            setImageUrl(url);
            handleChange(url);
          }
        }
      }}
    >
      {({ open }) => (
        <>
          <div
            className={`${
              isPending ? "opacity-50" : ""
            } relative rounded-full bg-white shadow-xl border-4 border-white transition-all hover:scale-[1.02] duration-300 flex items-center justify-center`}
          >
            <div className="md:w-28 md:h-28 w-24 h-24 relative rounded-full overflow-hidden">
              {/** Imagen nueva local (si existe, tiene prioridad sobre la del backend) */}
              {image && !imageUrl ? (
                <>
                  <div
                    onClick={handleClickOpen}
                    title="Cambiar imagen"
                    className="cursor-pointer absolute hover:scale-105 transition -bottom-1 -right-1 bg-[#E20A33] border-2 border-white p-2 rounded-full text-white shadow-md z-20"
                  >
                    <Camera className="size-4" strokeWidth={2.5} />
                  </div>
                  <Image
                    fill
                    className="rounded-full"
                    src={getImagetPath(image)}
                    alt="Imagen del logo"
                    style={{ objectFit: "cover" }}
                  />
                </>
              ) : imageUrl ? (
                <>
                  <div
                    onClick={handleClickOpen}
                    title="Cambiar imagen"
                    className="cursor-pointer absolute hover:scale-105 transition -bottom-1 -right-1 bg-[#E20A33] border-2 border-white p-2 rounded-full text-white shadow-md z-20"
                  >
                    <Camera className="size-4" strokeWidth={2.5} />
                  </div>
                  <Image
                    fill
                    className="rounded-full"
                    src={imageUrl}
                    alt="Imagen del logo"
                    style={{ objectFit: "cover" }}
                  />
                </>
              ) : (
                <div
                  onClick={() => open()}
                  className="flex w-full h-full cursor-pointer bg-slate-200 rounded-full flex-col items-center justify-center"
                >
                  <div
                    title="Subir imagen"
                    className="flex flex-col items-center justify-center font-bold"
                  >
                    <div className="cursor-pointer hover:scale-105 transition bg-[#E20A33] border-2 border-white p-2 rounded-full text-white shadow-md">
                      <Camera className="size-4" strokeWidth={2.5} />
                    </div>
                    <p className="text-[10px] font-bold text-neutral-500 mt-1">
                      Subir Logo
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          <ModalChangeLogo
            setImageUrl={setImageUrl}
            handleChange={handleChange}
            openWidget={() => open()}
            openDialog={openDialog}
            handleClose={handleClose}
          />
        </>
      )}
    </CldUploadWidget>
  );
}

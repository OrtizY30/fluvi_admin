import React, { useActionState, useState } from "react";
import { uploadBanner } from "@/actions/profile/upload-banner-action";
import { useActionFeedback } from "@/src/hooks/useActionFeedback";

type BannerResetFormProps = {
    imageUrl: string;
  setImageUrl: (url: string) => void;
}
export default function BannerResetForm({imageUrl, setImageUrl }: BannerResetFormProps) {
  const [banner, setBanner] = useState("");
  const [state, dispatch] = useActionState(uploadBanner, {
    errors: [],
    success: "",
    data: {
      banner: banner || "",
    },
  });

  useActionFeedback(state, {
    onSuccess: () => {
      setImageUrl(""); // Reset the image URL after successful reset
      setBanner(""); // Clear the banner state
    },
  });
  return (
    <>
      <form action={dispatch}>
        <input type="hidden" defaultValue={banner} name="banner" id="banner" />
        <button disabled={!imageUrl} type="submit" className=" text-md rounded-md p-2 px-3 cursor-pointer bg-brand-primary hover:bg-neutral-700 text-white transition-colors disabled:opacity-50">
          Eliminar
        </button>
      </form>
    </>
  );
}

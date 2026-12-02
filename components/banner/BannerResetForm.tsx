import React, { useActionState, useState } from "react";
import { Trash2 } from "lucide-react";
import { uploadBanner } from "@/actions/profile/upload-banner-action";
import { useActionFeedback } from "@/src/hooks/useActionFeedback";

type BannerResetFormProps = {
  imageUrl: string;
  setImageUrl: (url: string) => void;
};
export default function BannerResetForm({ imageUrl, setImageUrl }: BannerResetFormProps) {
  const [banner, setBanner] = useState("");
  const [state, dispatch, isPending] = useActionState(uploadBanner, {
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
    <form action={dispatch}>
      <input type="hidden" defaultValue={banner} name="banner" id="banner" />
      <button
        disabled={!imageUrl || isPending}
        type="submit"
        className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-md px-3 text-[13px] font-bold text-danger transition-colors hover:bg-danger-soft disabled:cursor-not-allowed disabled:opacity-50"
      >
        <Trash2 className="size-4" strokeWidth={2} />
        Eliminar
      </button>
    </form>
  );
}

"use client";

import Image from "next/image";
import Link from "next/link";
import { supportWhatsappLink } from "@/src/config/site";

export default function FloatingSupportButton() {
  const message = supportWhatsappLink("Hola, deseo hablar con soporte!");

  return (
    <Link
      href={message}
      title="Hablar con Soporte"
      className="fixed bottom-20 right-6 z-50  h-10 w-10 cursor-pointer"
      target="_blank"
      rel="noopener noreferrer"
    >
      <Image src={"/support.png"} fill alt="logo soporte" />
    </Link>
  );
}

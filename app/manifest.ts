import type { MetadataRoute } from "next";
import { BRAND_NAME } from "@/src/config/site";

/** Permite instalar el panel como app (necesario en iPhone para recibir notificaciones). */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/admin",
    name: `${BRAND_NAME} Admin`,
    short_name: BRAND_NAME,
    description: "Pedidos, menú e inventario de tu restaurante.",
    lang: "es",
    start_url: "/admin",
    scope: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#ffffff",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}

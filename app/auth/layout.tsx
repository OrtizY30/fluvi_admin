import ToastNotification from "@/components/ui/ToastNotification";
import { Metadata } from "next";
import { Logotipo } from "@/components/ui/fluvi";
import { BRAND_ICON, OG_IMAGE, SITE_URL, siteUrl } from "@/src/config/site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  icons: {
    icon: BRAND_ICON,
    apple: "/apple-touch-icon.png",
  },
  title: "Fluvi - Panel de Administración",
  description:
    "Gestiona productos, categorías y más desde tu panel de administración.",
  openGraph: {
    title: "Panel de Administración de Fluvi",
    description: "Fluvi, la mejor manera de vender tus productos por WhatsApp.",
    url: siteUrl("/auth/login"),
    siteName: "Fluvi Admin",
    images: [
      {
        url: OG_IMAGE,
        width: 800,
        height: 600,
        alt: "Fluvi Admin Logo",
      },
    ],
    locale: "es_419", // suponiendo que es para Colombia
    type: "website",
  },
};

/** Patrón de ondas decorativo (opcional) para el panel rojo. */
function Waves() {
  return (
    <svg
      aria-hidden
      className="pointer-events-none absolute inset-x-0 bottom-0 h-64 w-full text-white/10"
      viewBox="0 0 600 240"
      preserveAspectRatio="none"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
    >
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <path key={i} d={`M0 ${60 + i * 30} C 150 ${20 + i * 30}, 300 ${100 + i * 30}, 600 ${50 + i * 30}`} />
      ))}
    </svg>
  );
}

export default async function AuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <div className="flex min-h-screen w-full bg-surface-page">
        {/* Panel de marca (escritorio) */}
        <aside className="relative hidden w-[42%] max-w-xl flex-col justify-between overflow-hidden bg-brand-primary p-12 text-white lg:flex">
          <Logotipo variant="blanco" className="h-10" />
          <div className="relative z-10">
            <p className="text-4xl font-black leading-tight">
              Tu menú digital con pedidos directos a WhatsApp.
            </p>
            <p className="mt-3 text-base text-white/85">
              Gestiona tu menú, tus pedidos y las finanzas de tu restaurante desde un solo lugar.
            </p>
          </div>
          <p className="relative z-10 text-xs text-white/70">© Fluvi</p>
          <Waves />
        </aside>

        {/* Contenido */}
        <main className="flex flex-1 flex-col items-center px-4 py-8 sm:py-12 lg:justify-center">
          <div className="mb-8 lg:hidden">
            <Logotipo className="h-9" />
          </div>
          <div className="w-full max-w-md has-data-wide:md:max-w-3xl">{children}</div>
        </main>
      </div>

      <ToastNotification />
    </>
  );
}

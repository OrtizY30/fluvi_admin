import Sidebar from "@/components/admin/Sidebar";
import { verifySession } from "@/src/auth/dal";
import SetUserClient from "@/components/setUserClient";
import { Metadata } from "next";
import ToastNotification from "@/components/ui/ToastNotification";
import BottomBar from "@/components/admin/BottomBar";
import SocketNotifier from "@/components/admin/SocketNotifier";
import StoreStatusToggle from "@/components/admin/StoreStatusToggle";
import Link from "next/link";

export const metadata: Metadata = {
  metadataBase: new URL("https://fluvi.shop/admin"),
  title: "Fluvi - Panel de Administración",
  description:
    "Gestiona productos, categorías y más desde tu panel de administración.",
  openGraph: {
    title: "Panel de Administración de Fluvi",
    description:
      "Accede al panel para gestionar tu menú digital, pedidos por WhatsApp, productos, horarios y más.",
    url: "https://fluvi.shop/admin/productos",
    siteName: "Fluvi Admin",
    images: [
      {
        url: "/fluvi.png",
        width: 800,
        height: 600,
        alt: "Fluvi Admin Logo",
      },
    ],
    locale: "es_419",
    type: "website",
  },
  icons: {
    icon: "/fluvi.png",
  },
  twitter: {
    card: "summary_large_image",
    title: "Panel de Administración de Fluvi",
    description:
      "Gestiona tu restaurante en minutos desde cualquier lugar con Fluvi.",
    images: ["/fluvi.png"],
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { user, modifiers, horaries, socialMedia, business, categories } =
    await verifySession();

  if (!business) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-surface-base p-6">
        <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm">
          <h1 className="text-xl font-bold text-gray-900">
            No pudimos cargar tu negocio
          </h1>
          <p className="mt-2 text-sm text-gray-600">
            No encontramos la información de tu comercio. Intenta recargar la
            página o inicia sesión nuevamente.
          </p>
          <div className="mt-6 flex justify-center">
            <Link
              href="/auth/login"
              className="rounded-xl bg-brand-primary px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-red-800"
            >
              Volver a iniciar sesión
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative bg-surface-base-secundary overflow-hidden flex-col max-h-screen flex h-screen">
      <SetUserClient
        categories={categories}
        business={business}
        socialMedia={socialMedia}
        horaries={horaries}
        modifiers={modifiers}
        user={user}
      />

      <div className="w-full flex-1 flex overflow-hidden">
        <Sidebar />
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="flex items-center justify-between gap-2 bg-white border-b border-gray-200 px-4 py-1.5 flex-shrink-0">
            <span className="text-sm font-bold text-gray-700 truncate">
              {business.name || user.name}
            </span>
            <StoreStatusToggle initialIsOpen={Boolean(business.isOpen ?? true)} />
          </div>
          <div className="flex-1 overflow-auto pb-16 md:pb-0">{children}</div>
        </div>
        <BottomBar />
      </div>

      <ToastNotification />
      <SocketNotifier businessId={business.id} />
    </div>
  );
}

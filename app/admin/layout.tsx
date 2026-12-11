import Sidebar from "@/components/admin/Sidebar";
import { verifySession } from "@/src/auth/dal";
import SetUserClient from "@/components/setUserClient";
import { Metadata } from "next";
import ToastNotification from "@/components/ui/ToastNotification";
import BottomBar from "@/components/admin/BottomBar";
import SocketNotifier from "@/components/admin/SocketNotifier";
import Header from "@/components/admin/Header";
import Link from "next/link";
import AccountStatusBanner from "@/components/admin/AccountStatusBanner";
import HelpButton from "@/components/help/HelpButton";
import HelpDrawer from "@/components/help/HelpDrawer";
import { BRAND_ICON, OG_IMAGE, SITE_URL, siteUrl } from "@/src/config/site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Fluvi - Panel de Administración",
  description:
    "Gestiona productos, categorías y más desde tu panel de administración.",
  openGraph: {
    title: "Panel de Administración de Fluvi",
    description:
      "Accede al panel para gestionar tu menú digital, pedidos por WhatsApp, productos, horarios y más.",
    url: siteUrl("/admin"),
    siteName: "Fluvi Admin",
    images: [
      {
        url: OG_IMAGE,
        width: 800,
        height: 600,
        alt: "Fluvi Admin Logo",
      },
    ],
    locale: "es_419",
    type: "website",
  },
  icons: {
    icon: BRAND_ICON,
  },
  twitter: {
    card: "summary_large_image",
    title: "Panel de Administración de Fluvi",
    description:
      "Gestiona tu restaurante en minutos desde cualquier lugar con Fluvi.",
    images: [OG_IMAGE],
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { user, plan, modifiers, horaries, socialMedia, business, categories } =
    await verifySession();
  // Pedidos en línea, inventario y finanzas solo con planes que reciben pedidos en Fluvi.
  const canOperate = plan.onlineOrders;

  if (!business) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-surface-page p-6">
        <div className="w-full max-w-md rounded-lg border border-line bg-surface-card p-8 text-center shadow-card">
          <h1 className="text-xl font-extrabold text-ink">
            No pudimos cargar tu negocio
          </h1>
          <p className="mt-2 text-sm text-ink-secondary">
            No encontramos la información de tu comercio. Intenta recargar la
            página o inicia sesión nuevamente.
          </p>
          <div className="mt-6 flex justify-center">
            <Link
              href="/auth/login"
              className="rounded-md bg-brand-primary px-5 py-2.5 text-sm font-bold text-white shadow-card transition-colors hover:bg-brand-hover"
            >
              Volver a iniciar sesión
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const initialIsOpen = Boolean(business.isOpen ?? true);

  return (
    <div className="relative flex h-dvh max-h-dvh flex-col overflow-hidden bg-surface-page">
      <SetUserClient
        categories={categories}
        plan={plan}
        business={business}
        socialMedia={socialMedia}
        horaries={horaries}
        modifiers={modifiers}
        user={user}
      />

      <div className="flex w-full flex-1 overflow-hidden">
        <Sidebar initialIsOpen={initialIsOpen} canOperate={canOperate} />
        <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
          <Header initialIsOpen={initialIsOpen} />
          <AccountStatusBanner
            isSuspended={business.isSuspended}
            suspendedReason={business.suspendedReason}
            subscriptionType={user.subscriptionType}
            subscriptionEnd={user.subscriptionEnd}
          />
          <main className="custom-scroll flex-1 overflow-auto pb-16 md:pb-0">
            {children}
          </main>
        </div>
        <BottomBar initialIsOpen={initialIsOpen} canOperate={canOperate} />
      </div>

      <ToastNotification withBottomBar withOrdersContainer />
      {canOperate && <SocketNotifier businessId={business.id} />}
      {/* Ayuda contextual: guías del Centro de ayuda para la pantalla actual */}
      <HelpButton />
      <HelpDrawer />
    </div>
  );
}

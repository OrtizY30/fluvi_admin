import type { Metadata, Viewport } from "next";
import { Nunito } from "next/font/google";
import "./globals.css";
import { BRAND_ICON, BRAND_NAME, SITE_URL } from "@/src/config/site";

// Tipografía única de la marca Fluvi
const nunito = Nunito({
  subsets: ["latin"],
  weight: ["400", "600", "700", "800", "900"],
  variable: "--font-nunito",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: `${BRAND_NAME} - Tu Menú Digital`,
  description: "Crea tu menú digital fácil y rápido 🚀",
  icons: {
    icon: BRAND_ICON,
    apple: "/apple-touch-icon.png",
  },
  appleWebApp: { capable: true, title: BRAND_NAME, statusBarStyle: "default" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // Con "cover" iOS informa el área segura (env(safe-area-inset-*)) al abrir Fluvi como app.
  viewportFit: "cover",
  themeColor: "#ffffff",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" suppressHydrationWarning>
      <body className={`${nunito.className} ${nunito.variable} antialiased`}>
        {children}
      </body>
    </html>
  );
}

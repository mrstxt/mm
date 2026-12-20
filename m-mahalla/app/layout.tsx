import type { Metadata, Viewport } from "next";
import Script from "next/script";
import "./globals.css";
import { AppProvider } from "@/lib/store";
import { I18nProvider } from "@/lib/i18n";
import { ChatProvider } from "@/lib/chats";
import { TelegramBootstrap } from "@/components/TelegramBootstrap";

export const metadata: Metadata = {
  title: "Mening Mahallam — yordam doimo yoningizda",
  description:
    "Mahalla ijtimoiy platformasi: xizmatlar katalogi, chetlanadigan yo‘llar, qo‘shni yordami va mahalla xabarlari. Open Data Challenge 2026.",
  manifest: "/manifest.webmanifest",
  applicationName: "Mening Mahallam",
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/logo-mark.svg", type: "image/svg+xml", sizes: "any" },
    ],
    apple: "/icon.svg",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Mening Mahallam",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
  themeColor: "#ffffff",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="uz">
      <body className="font-sans antialiased">
        <Script
          src="https://telegram.org/js/telegram-web-app.js"
          strategy="beforeInteractive"
        />
        <TelegramBootstrap />
        <I18nProvider>
          <AppProvider>
            <ChatProvider>{children}</ChatProvider>
          </AppProvider>
        </I18nProvider>
      </body>
    </html>
  );
}

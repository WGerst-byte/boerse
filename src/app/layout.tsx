import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";

import { SiteFooter } from "@/components/SiteFooter";
import { BottomNav } from "@/components/nav/BottomNav";
import { MobileHeader } from "@/components/nav/MobileHeader";
import { Sidebar } from "@/components/nav/Sidebar";
import { Providers } from "@/components/providers";

import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Finanzpfad – Finanzwissen einfach verstehen",
    template: "%s · Finanzpfad",
  },
  description:
    "Finanzbildung für Anfänger: Lerne Börse, Aktien, ETFs und Risiko in einfacher Sprache kennen – kostenlos, werbefrei und ohne Verkaufsdruck.",
  applicationName: "Finanzpfad",
  authors: [{ name: "Finanzpfad" }],
  keywords: [
    "Finanzbildung",
    "ETF",
    "Aktien",
    "Börse",
    "Anlegerprofil",
    "Finanzlexikon",
  ],
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F7F9FC" },
    { media: "(prefers-color-scheme: dark)", color: "#080D19" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="de" suppressHydrationWarning className={inter.variable}>
      <body className="min-h-dvh bg-background font-sans text-foreground antialiased">
        <Providers>
          <a
            href="#hauptinhalt"
            className="sr-only z-[100] rounded-lg bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
          >
            Zum Hauptinhalt springen
          </a>

          <Sidebar />

          <div className="flex min-h-dvh flex-col md:pl-64">
            <MobileHeader />
            <div className="flex flex-1 flex-col pb-[calc(4rem+env(safe-area-inset-bottom))] md:pb-0">
              <main id="hauptinhalt" className="flex-1">
                {children}
              </main>
              <SiteFooter />
            </div>
          </div>

          <BottomNav />
        </Providers>
      </body>
    </html>
  );
}


import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "@/styles/tokens.css";
import "@/styles/base.css";
import "@/styles/shell.css";
import "@/styles/forms.css";
import Header from "@/components/shell/Header";
import Footer from "@/components/shell/Footer";
import ConsentPanel from "@/components/shell/ConsentPanel";
import ReviewDialog from "@/components/shell/ReviewDialog";
import AccessibilityDialog from "@/components/shell/AccessibilityDialog";
import Runtime from "@/components/shell/Runtime";
import { services } from "@/lib/content";
import { motionBootstrap } from "@/lib/motion";
import { canonicalRoutes } from "@/lib/routes";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(site.origin),
  applicationName: site.name,
  authors: [{ name: site.person, url: site.origin }],
  creator: site.person,
  publisher: site.person,
  formatDetection: { telephone: false, email: false, address: false },
  // The logo on a navy tile. All three files are made by tools/build-brand.mjs.
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "16x16 32x32 48x48" },
      { url: "/icon.svg", type: "image/svg+xml" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
  },
};

export const viewport: Viewport = { themeColor: "#080c14", colorScheme: "dark", width: "device-width", initialScale: 1 };

const menu = services.map(({ id, name }) => ({ id, name }));

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-PH" data-motion="full" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: motionBootstrap }} />
        <link rel="preload" href="/media/fonts/sora.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/media/fonts/instrument-sans.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      </head>
      <body>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <Header services={menu} />
        <main id="main" tabIndex={-1}>
          {children}
        </main>
        <Footer />
        <ConsentPanel />
        <ReviewDialog />
        <AccessibilityDialog />
        <Runtime routes={canonicalRoutes} />
      </body>
    </html>
  );
}

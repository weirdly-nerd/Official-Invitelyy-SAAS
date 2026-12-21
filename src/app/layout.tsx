import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { AuthProvider } from "@/context/AuthContext";
import { fontVariables } from "@/lib/fonts";
import { SITE_NAME, siteUrl } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: `${SITE_NAME} — Digital wedding invitations, beautifully personal`,
    template: `%s · ${SITE_NAME}`,
  },
  description:
    "A digital wedding stationery studio. Choose a design, make it yours with your photographs and every ceremony, and share one beautiful link with everyone you love.",
  keywords: [
    "digital wedding invitation",
    "wedding invitation website",
    "Indian wedding invitation",
    "online wedding card",
    "wedding RSVP",
    "save the date",
  ],
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    locale: "en_IN",
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#f8f5ef",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={`${fontVariables} antialiased`} suppressHydrationWarning>
      <head>
        {/* Marks JS as available before paint so scroll reveals never flash. */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body className="iv-grain flex min-h-screen flex-col font-sans text-espresso">
        <AuthProvider>{children}</AuthProvider>
        <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />
      </body>
    </html>
  );
}

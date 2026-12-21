import type { Metadata } from "next";
import Script from "next/script";
import { Jost, Marcellus, Italianno } from "next/font/google";
import { AuthProvider } from "@/context/AuthContext";
import "./globals.css";

const jost = Jost({
  variable: "--font-jost",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

const marcellus = Marcellus({
  variable: "--font-marcellus",
  subsets: ["latin"],
  weight: "400",
});

const italianno = Italianno({
  variable: "--font-italianno",
  subsets: ["latin"],
  weight: "400",
});

export const metadata: Metadata = {
  title: {
    default: "Invitelyy - Digital Wedding Invitations Made Effortless",
    template: "%s | Invitelyy",
  },
  description:
    "Create stunning digital wedding invitations in minutes. Interactive themes, RSVP tracking, wishes wall, and instant WhatsApp sharing.",
  keywords: [
    "digital wedding invitation",
    "online wedding card",
    "wedding website",
    "RSVP tracking",
    "Indian wedding invitation",
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en-IN"
      className={`${jost.variable} ${marcellus.variable} ${italianno.variable} antialiased`}
    >
      <body className="iv-grain min-h-screen flex flex-col bg-paper font-jost text-ink">
        <AuthProvider>{children}</AuthProvider>
        <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />
      </body>
    </html>
  );
}

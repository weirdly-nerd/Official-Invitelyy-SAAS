import type { Metadata } from "next";
import LiveReceiver from "./LiveReceiver";

export const metadata: Metadata = { title: "Live preview", robots: { index: false, follow: false } };

export default function LivePreviewPage() {
  return <LiveReceiver />;
}

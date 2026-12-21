import type { Metadata } from "next";
import DashboardHome from "@/components/dashboard/DashboardHome";
import { getAllTemplates } from "@/lib/invite/repository";
import { siteUrl } from "@/lib/site";

/** Admin changes to designs, testimonials and pricing appear within five minutes. */
export const revalidate = 300;

export const metadata: Metadata = { title: "Your invitations", robots: { index: false } };

export default async function DashboardPage() {
  const templates = await getAllTemplates(true);
  return <DashboardHome templates={templates} appUrl={siteUrl()} />;
}

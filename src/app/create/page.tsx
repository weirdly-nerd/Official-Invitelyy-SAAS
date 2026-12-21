import type { Metadata } from "next";
import Builder from "@/components/builder/Builder";
import { getAllTemplates, getCategories, getSettings } from "@/lib/invite/repository";
import { siteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "Create your invitation",
  robots: { index: false },
};

const STEP_KEYS = ["occasion", "template", "couple", "events", "style", "preview", "publish"];

type Props = { searchParams: Promise<{ template?: string; id?: string; step?: string }> };

export default async function CreatePage({ searchParams }: Props) {
  const [{ template, id, step }, templates, categories, settings] = await Promise.all([searchParams, getAllTemplates(), getCategories(), getSettings()]);
  const initialTemplate = templates.some((t) => t.id === template) ? (template as string) : templates[0].id;
  const validId = id && /^[a-f0-9]{24}$/i.test(id) ? id : null;
  return (
    <Builder
      key={validId ?? "new"}
      templates={templates}
      categories={categories}
      initialTemplate={initialTemplate}
      initialId={validId}
      initialStep={Math.max(0, STEP_KEYS.indexOf(step ?? ""))}
      appUrl={siteUrl()}
      priceInr={settings.requirePaymentToPublish ? settings.priceInr : 0}
    />
  );
}

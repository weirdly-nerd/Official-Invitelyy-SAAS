import { coupleNames, formatLongDate } from "@/lib/invite/resolve";
import { loadPublished } from "@/lib/invite/published";
import { resolveTheme } from "@/lib/invite/resolve";
import { OCCASION_LABELS } from "@/lib/invite/types";
import { OG_SIZE, ogCard } from "@/lib/og";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "Wedding invitation";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const inv = await loadPublished(slug);
  if (!inv || inv.kind === "legacy") {
    return ogCard({ eyebrow: "You're invited", title: inv?.names ?? "A celebration", subtitle: "Open your invitation" });
  }
  const theme = resolveTheme(inv.template, inv.content.design);
  return ogCard({
    eyebrow: OCCASION_LABELS[inv.content.occasion],
    title: coupleNames(inv.content.partnerOne, inv.content.partnerTwo),
    subtitle: formatLongDate(inv.content.weddingDate),
    background: theme.colors.background,
    ink: theme.colors.ink,
    accent: theme.colors.accent,
  });
}

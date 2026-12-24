import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { after } from "next/server";
import InvitationRenderer, { interactiveDetails } from "@/components/invite/InvitationRenderer";
import ReportLink from "@/components/invite/ReportLink";
import { coupleNames, formatLongDate } from "@/lib/invite/resolve";
import { loadPublished, recordVisit } from "@/lib/invite/published";
import { OCCASION_LABELS } from "@/lib/invite/types";
import { inviteUrl } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const inv = await loadPublished(slug);
  if (!inv) return { title: "Invitation not found", robots: { index: false } };
  if (inv.kind === "legacy") return { title: inv.names, robots: { index: false } };

  const names = coupleNames(inv.content.partnerOne, inv.content.partnerTwo);
  const occasion = OCCASION_LABELS[inv.content.occasion];
  const date = formatLongDate(inv.content.weddingDate);
  const description = inv.content.invitationMessage || `You're invited to the ${occasion.toLowerCase()} of ${names}${date ? ` on ${date}` : ""}.`;
  return {
    title: { absolute: `${names} · ${occasion}` },
    description,
    alternates: { canonical: inviteUrl(inv.slug) },
    // Couples' pages are private by default; only "public" ones may be indexed.
    robots: inv.visibility === "public" ? { index: true, follow: false } : { index: false, follow: false },
    openGraph: { type: "website", title: `${names} — ${occasion}`, description, url: inviteUrl(inv.slug) },
    twitter: { card: "summary_large_image", title: `${names} — ${occasion}`, description },
  };
}

export default async function PublicInvitationPage({ params }: Props) {
  const { slug } = await params;
  const inv = await loadPublished(slug);
  if (!inv) notFound();
  after(() => recordVisit(inv.id));

  if (inv.kind === "legacy") {
    return (
      <iframe
        src={`/api/invite-page/${inv.slug}`}
        className="fixed inset-0 h-[100dvh] w-screen border-0"
        title={`Wedding invitation — ${inv.names}`}
        allow="autoplay"
      />
    );
  }

  // Interactive designs fill the screen and carry their own report link.
  const isInteractive = interactiveDetails({ template: inv.template, content: inv.content, slug: inv.slug }) !== null;
  return (
    <main>
      <InvitationRenderer template={inv.template} content={inv.content} slug={inv.slug} />
      {!isInteractive && (
        <div className="pb-6 text-center" style={{ background: inv.content.design.background ?? inv.template.colors.background }}>
          <ReportLink slug={inv.slug} />
        </div>
      )}
    </main>
  );
}

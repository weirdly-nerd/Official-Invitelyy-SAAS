import type { ReactNode } from "react";
import type { InvitationContent, ResolvedTheme, SectionKey, TemplateConfig } from "@/lib/invite/types";
import { interactiveConfig, type InteractiveConfig } from "@/lib/invite/interactive-config";
import { coupleNames, formatLongDate, primaryEvent, resolveTheme } from "@/lib/invite/resolve";
import { inviteUrl, siteUrl } from "@/lib/site";
import { themeStyle } from "./theme-style";
import Reveal from "@/components/ui/Reveal";
import Hero from "./Hero";
import InteractiveInvitation from "./InteractiveInvitation";
import Countdown from "./Countdown";
import Gallery from "./Gallery";
import InviteFooter from "./InviteFooter";
import RsvpForm from "./RsvpForm";
import { ClosingSection, CoupleSection, MessageSection, ScheduleSection, VenueSection } from "./Sections";
import { SectionHeading } from "./parts";

interface RendererProps {
  template: TemplateConfig;
  content: InvitationContent;
  /** Published slug: enables RSVP submission */
  slug?: string;
  /** In previews: no map embeds, RSVP is simulated, and footer is quieter */
  preview?: boolean;
  /** Override for the hero height, e.g. inside a phone frame */
  viewportHeight?: string;
}

const PAD = { airy: "clamp(96px,14vw,168px)", balanced: "clamp(72px,11vw,128px)", compact: "clamp(52px,8vw,88px)" };

function Block({ children, theme, wide, alt }: { children: ReactNode; theme: ResolvedTheme; wide?: boolean; alt?: boolean }) {
  return (
    <section style={{ paddingBlock: PAD[theme.density], background: alt ? "color-mix(in srgb, var(--c-surface) 70%, transparent)" : undefined }}>
      <Reveal className={`mx-auto px-6 ${wide ? "max-w-[1080px]" : "max-w-[860px]"}`}>{children}</Reveal>
    </section>
  );
}

/** Null when the standard renderer should draw this invitation. */
export function interactiveDetails({ template, content, slug, preview }: RendererProps): InteractiveConfig | null {
  if (!template.interactive) return null;
  return interactiveConfig(content, { homeUrl: siteUrl(), shareUrl: slug && inviteUrl(slug), slug, preview: Boolean(preview) });
}

export default function InvitationRenderer(props: RendererProps) {
  const details = interactiveDetails(props);
  if (!props.template.interactive || !details) return <StandardInvitation {...props} />;
  return (
    <InteractiveInvitation
      key={props.template.interactive}
      design={props.template.interactive}
      background={props.template.colors.background}
      config={details}
      slug={props.slug}
      viewportHeight={props.viewportHeight}
    />
  );
}

function StandardInvitation({ template, content, slug, preview, viewportHeight }: RendererProps) {
  const theme = resolveTheme(template, content.design);
  const names = coupleNames(content.partnerOne, content.partnerTwo);
  const main = primaryEvent(content.events);
  const upper = theme.layout.headingCase === "upper";
  const props = { content, theme, preview };

  const rsvpDeadline = (() => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(content.weddingDate)) return undefined;
    const d = new Date(`${content.weddingDate}T12:00:00Z`);
    d.setUTCDate(d.getUTCDate() - 21);
    return formatLongDate(d.toISOString().slice(0, 10));
  })();

  // Alternate the background of visible "feature" sections, in order.
  const shown: Partial<Record<SectionKey, boolean>> = {
    couple: Boolean(content.partnerOneFamily || content.partnerTwoFamily || content.story),
    schedule: content.events.length > 0,
    gallery: content.showGallery && content.gallery.length > 0,
    rsvp: content.showRsvp,
  };
  const altMap: Partial<Record<SectionKey, boolean>> = {};
  template.sections
    .filter((k) => shown[k])
    .forEach((k, i) => {
      altMap[k] = i % 2 === 0;
    });
  const render = (key: SectionKey): ReactNode => {
    switch (key) {
      case "hero":
        return <Hero key={key} content={content} theme={theme} mode="full" />;
      case "couple": {
        if (!content.partnerOneFamily && !content.partnerTwoFamily && !content.story) return null;
        return (
          <Block key={key} theme={theme} alt={altMap[key]}>
            <CoupleSection {...props} />
          </Block>
        );
      }
      case "countdown":
        if (!content.showCountdown || !content.weddingDate) return null;
        return (
          <Block key={key} theme={theme}>
            <SectionHeading eyebrow="Counting down to" title={formatLongDate(content.weddingDate)} ornament="none" align="center" upper={upper} />
            <div className="mt-10">
              <Countdown date={content.weddingDate} time={main?.date === content.weddingDate ? main?.startTime : undefined} />
            </div>
          </Block>
        );
      case "schedule":
        if (!content.events.length) return null;
        return (
          <Block key={key} theme={theme} wide alt={altMap[key]}>
            <ScheduleSection {...props} />
          </Block>
        );
      case "venue":
        if (!main) return null;
        return (
          <Block key={key} theme={theme} wide>
            <VenueSection {...props} />
          </Block>
        );
      case "gallery":
        if (!content.showGallery || !content.gallery.length) return null;
        return (
          <Block key={key} theme={theme} wide alt={altMap[key]}>
            <SectionHeading eyebrow="Moments" title="Our gallery" ornament={theme.ornament} align={theme.layout.align} upper={upper} />
            <div className="mt-10">
              <Gallery images={content.gallery} layout={theme.layout.gallery} names={names} />
            </div>
          </Block>
        );
      case "message":
        if (!content.personalMessage) return null;
        return (
          <Block key={key} theme={theme}>
            <MessageSection {...props} />
          </Block>
        );
      case "rsvp":
        if (!content.showRsvp) return null;
        return (
          <Block key={key} theme={theme} alt={altMap[key]}>
            <div id="rsvp" className="scroll-mt-6">
              <SectionHeading eyebrow="Kindly respond" title="Will you join us?" ornament={theme.ornament} align="center" upper={upper} />
              <div className="mt-10">
                <RsvpForm slug={preview ? undefined : slug} deadline={rsvpDeadline} />
              </div>
            </div>
          </Block>
        );
      case "closing":
        return (
          <Block key={key} theme={theme}>
            <ClosingSection {...props} />
          </Block>
        );
      default:
        return null;
    }
  };

  return (
    <div className="invitation min-h-full w-full overflow-x-clip" style={themeStyle(theme, viewportHeight)}>
      {template.sections.map(render)}
      <InviteFooter names={names} date={formatLongDate(content.weddingDate)} preview={preview} />
    </div>
  );
}

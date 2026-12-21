import type { CSSProperties, ReactNode } from "react";
import type { InvitationContent, Occasion, ResolvedTheme } from "@/lib/invite/types";
import { formatDotDate, formatLongDate, monogramFor, primaryEvent } from "@/lib/invite/resolve";
import { BorderFrame, Ornament, PhotoFrame } from "./parts";

const LEAD: Record<Occasion, string> = {
  wedding: "Together with their families",
  engagement: "Celebrating the engagement of",
  "save-the-date": "Save the date",
  reception: "Please join us for the reception of",
  anniversary: "Celebrating the anniversary of",
  celebration: "You are warmly invited",
};

function cityOf(address?: string): string {
  if (!address) return "";
  const parts = address.split(",").map((p) => p.trim()).filter(Boolean);
  if (parts.length >= 2) return parts[parts.length - 2].replace(/\d+/g, "").trim();
  return parts[0]?.replace(/\d+/g, "").trim() ?? "";
}

interface HeroProps {
  content: InvitationContent;
  theme: ResolvedTheme;
  /** "cover" renders inside a fixed 400×560 card; "full" is the microsite opening */
  mode: "cover" | "full";
  /** Covers normally omit the message; the editor demo shows it */
  showMessage?: boolean;
}

/** Picks a size for the fixed cover or a fluid size for the full page. */
const sz = (cover: boolean, coverPx: number, full: string) => (cover ? `${coverPx}px` : full);

function Names({
  content,
  theme,
  cover,
  stacked = true,
  size,
  style,
}: {
  content: InvitationContent;
  theme: ResolvedTheme;
  cover: boolean;
  stacked?: boolean;
  size?: [number, string];
  style?: CSSProperties;
}) {
  const upper = theme.layout.headingCase === "upper";
  const [cpx, full] = size ?? (upper ? [34, "clamp(40px,9vw,76px)"] : [46, "clamp(52px,11vw,104px)"]);
  const nameStyle: CSSProperties = {
    fontFamily: "var(--f-heading)",
    fontSize: sz(cover, cpx, full),
    lineHeight: upper ? 1.08 : 0.98,
    letterSpacing: upper ? "0.12em" : "-0.015em",
    textTransform: upper ? "uppercase" : "none",
    fontWeight: 400,
    color: "var(--c-ink)",
    ...style,
  };
  const amp = (
    <span
      style={{
        fontFamily: "var(--f-script)",
        fontSize: sz(cover, upper ? 30 : 34, upper ? "clamp(34px,6vw,54px)" : "clamp(38px,7vw,64px)"),
        color: "var(--c-accent)",
        letterSpacing: 0,
        textTransform: "none",
        display: stacked ? "block" : "inline-block",
        lineHeight: 1,
        margin: stacked ? "0.12em 0" : "0 0.25em",
      }}
    >
      &amp;
    </span>
  );
  return (
    <h1 style={nameStyle}>
      <span style={{ display: stacked ? "block" : "inline" }}>{content.partnerOne || "Partner One"}</span>
      {amp}
      <span style={{ display: stacked ? "block" : "inline" }}>{content.partnerTwo || "Partner Two"}</span>
    </h1>
  );
}

function Lead({ content, cover, align = "center" }: { content: InvitationContent; cover: boolean; align?: "center" | "left" }) {
  return (
    <p
      style={{
        fontFamily: "var(--f-body)",
        fontSize: sz(cover, 9.5, "11px"),
        letterSpacing: "0.3em",
        textTransform: "uppercase",
        color: "var(--c-muted)",
        textAlign: align,
      }}
    >
      {LEAD[content.occasion]}
    </p>
  );
}

function DateLine({ content, cover, align = "center", long }: { content: InvitationContent; cover: boolean; align?: "center" | "left"; long?: boolean }) {
  const main = primaryEvent(content.events);
  const city = cityOf(main?.venueAddress);
  const date = long ? formatLongDate(content.weddingDate) : formatDotDate(content.weddingDate);
  if (!date && !city) return null;
  return (
    <div style={{ textAlign: align, fontFamily: "var(--f-body)", color: "var(--c-ink)" }}>
      {date && (
        <p style={{ fontSize: sz(cover, 12, "clamp(14px,2.2vw,17px)"), letterSpacing: long ? "0.04em" : "0.24em" }}>{date}</p>
      )}
      {city && (
        <p style={{ marginTop: 6, fontSize: sz(cover, 9.5, "12px"), letterSpacing: "0.26em", textTransform: "uppercase", color: "var(--c-muted)" }}>
          {city}
        </p>
      )}
    </div>
  );
}

function Message({
  content,
  cover,
  align = "center",
  width = "34ch",
  force,
}: {
  content: InvitationContent;
  cover: boolean;
  align?: "center" | "left";
  width?: string;
  force?: boolean;
}) {
  if (!content.invitationMessage || (cover && !force)) return null;
  return (
    <p
      style={{
        fontFamily: "var(--f-body)",
        fontSize: cover ? "11px" : "clamp(15px,2.3vw,18px)",
        lineHeight: cover ? 1.5 : 1.7,
        color: "var(--c-muted)",
        maxWidth: width,
        margin: align === "center" ? "0 auto" : undefined,
        textAlign: align,
        fontStyle: "italic",
      }}
    >
      {content.invitationMessage}
    </p>
  );
}

function Shell({ cover, children, style, className = "" }: { cover: boolean; children: ReactNode; style?: CSSProperties; className?: string }) {
  return (
    <section
      className={`relative w-full overflow-hidden ${className}`}
      style={{ minHeight: cover ? "100%" : "var(--inv-vh, 100svh)", height: cover ? "100%" : undefined, ...style }}
    >
      {children}
    </section>
  );
}

export default function Hero({ content, theme, mode, showMessage }: HeroProps) {
  const cover = mode === "cover";
  const { layout, ornament, border, imageFocus } = theme;
  const alt = `${content.partnerOne || "The couple"} and ${content.partnerTwo || "partner"}`;
  const priority = !cover;

  switch (layout.hero) {
    case "split":
      return (
        <Shell cover={cover} className="grid" style={{ gridTemplateRows: cover ? "56% 44%" : undefined }}>
          <div className={cover ? "contents" : "grid min-h-[inherit] md:grid-cols-2"}>
            <PhotoFrame
              src={content.couplePhoto}
              alt={alt}
              shape="rect"
              focus={imageFocus}
              priority={priority}
              className={cover ? "h-full w-full" : "h-[58svh] w-full md:h-auto md:min-h-[inherit]"}
              sizes="(max-width: 768px) 100vw, 50vw"
            />
            <div
              className="flex flex-col justify-center"
              style={{ padding: cover ? "22px 26px" : "clamp(40px,7vw,96px)", gap: cover ? 10 : 22 }}
            >
              <Lead content={content} cover={cover} align="left" />
              <Names
                content={content}
                theme={theme}
                cover={cover}
                size={[cover ? 30 : 0, "clamp(46px,7.4vw,96px)"]}
                style={{ textAlign: "left", letterSpacing: "0.02em" }}
              />
              <div style={{ width: 48, height: 1, background: "var(--c-ink)" }} />
              <DateLine content={content} cover={cover} align="left" long={!cover} />
              <Message content={content} cover={cover} align="left" />
            </div>
          </div>
        </Shell>
      );

    case "fullbleed":
      return (
        <Shell cover={cover} className="flex items-end" style={{ color: "#FFFEFA" }}>
          <PhotoFrame src={content.couplePhoto} alt={alt} shape="rect" focus={imageFocus} priority={priority} className="absolute inset-0" sizes="100vw" />
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{ background: "linear-gradient(180deg, rgba(40,28,22,.06) 30%, rgba(40,28,22,.7) 100%)" }}
          />
          <div className="relative w-full text-center" style={{ padding: cover ? "0 22px 30px" : "0 24px clamp(56px,10vh,110px)" }}>
            <Ornament kind={ornament === "none" ? "arch" : ornament} variant="crest" className="mx-auto" style={{ color: "#F3E6D3", width: cover ? 42 : 64 }} />
            <p style={{ fontFamily: "var(--f-script)", fontSize: sz(cover, 26, "clamp(32px,5vw,46px)"), marginTop: 10, color: "#F3E6D3" }}>
              {content.occasion === "save-the-date" ? "Save our date" : "We're getting married"}
            </p>
            <h1
              style={{
                fontFamily: "var(--f-heading)",
                fontSize: sz(cover, 40, "clamp(48px,10vw,112px)"),
                lineHeight: 1,
                color: "#FFFEFA",
                letterSpacing: "-0.01em",
              }}
            >
              {content.partnerOne || "Partner One"} <span style={{ fontStyle: "italic", fontWeight: 400 }}>&amp;</span> {content.partnerTwo || "Partner Two"}
            </h1>
            <p style={{ marginTop: cover ? 10 : 18, fontFamily: "var(--f-body)", letterSpacing: "0.28em", textTransform: "uppercase", fontSize: sz(cover, 10, "13px") }}>
              {formatDotDate(content.weddingDate)} · {cityOf(primaryEvent(content.events)?.venueAddress)}
            </p>
          </div>
        </Shell>
      );

    case "arch":
      return (
        <Shell cover={cover} className="flex flex-col items-center justify-center text-center" style={{ padding: cover ? "26px 28px" : "clamp(64px,9vw,120px) 24px" }}>
          <div className="relative" style={{ width: cover ? 190 : "min(380px, 74vw)" }}>
            <Ornament
              kind={ornament}
              variant="divider"
              className="absolute left-1/2 z-10 -translate-x-1/2"
              style={{ width: cover ? 230 : "min(460px, 92vw)", top: cover ? -22 : -40 }}
            />
            <PhotoFrame src={content.couplePhoto} alt={alt} shape="arch" focus={imageFocus} priority={priority} style={{ aspectRatio: "4 / 5" }} />
          </div>
          <div style={{ marginTop: cover ? 16 : 40 }}>
            <Lead content={content} cover={cover} />
            <div style={{ marginTop: cover ? 8 : 16 }}>
              <Names content={content} theme={theme} cover={cover} stacked={false} size={theme.layout.headingCase === "upper" ? [24, "clamp(34px,7vw,64px)"] : [36, "clamp(46px,9vw,88px)"]} />
            </div>
            <div style={{ marginTop: cover ? 10 : 22 }}>
              <DateLine content={content} cover={cover} />
            </div>
            {!cover && (
              <div style={{ marginTop: 28 }}>
                <Message content={content} cover={cover} />
              </div>
            )}
          </div>
        </Shell>
      );

    case "minimal":
      return (
        <Shell cover={cover} className="flex flex-col justify-between" style={{ padding: cover ? "30px 30px" : "clamp(56px,9vw,120px) clamp(28px,8vw,120px)" }}>
          <div className="flex items-start justify-between" style={{ gap: 20 }}>
            <PhotoFrame src={content.couplePhoto} alt={alt} shape="circle" focus={imageFocus} priority={priority} style={{ width: cover ? 74 : "clamp(96px,14vw,150px)" }} />
            <p style={{ fontFamily: "var(--f-body)", fontSize: sz(cover, 9.5, "12px"), letterSpacing: "0.26em", textTransform: "uppercase", color: "var(--c-muted)", textAlign: "right" }}>
              {LEAD[content.occasion]}
            </p>
          </div>
          <div style={{ margin: cover ? "26px 0" : "clamp(48px,10vh,120px) 0" }}>
            <h1
              style={{
                fontFamily: "var(--f-heading)",
                fontWeight: 300,
                fontSize: sz(cover, 52, "clamp(64px,13vw,168px)"),
                lineHeight: 0.92,
                letterSpacing: "-0.03em",
                color: "var(--c-ink)",
              }}
            >
              {content.partnerOne || "Partner One"}
              <br />
              <span style={{ color: "var(--c-accent)", fontStyle: "italic" }}>and</span> {content.partnerTwo || "Partner Two"}
            </h1>
          </div>
          <div>
            <div style={{ height: 1, background: "color-mix(in srgb, var(--c-ink) 30%, transparent)", marginBottom: cover ? 12 : 22 }} />
            <div className="flex flex-wrap items-baseline justify-between" style={{ gap: 12 }}>
              <DateLine content={content} cover={cover} align="left" long />
              {!cover && <Message content={content} cover={cover} align="left" width="30ch" />}
            </div>
          </div>
        </Shell>
      );

    case "monogram": {
      const mono = monogramFor(content.partnerOne, content.partnerTwo, content.monogram);
      return (
        <Shell cover={cover} className="flex items-center justify-center" style={{ padding: cover ? 18 : "clamp(28px,5vw,64px)" }}>
          <BorderFrame border={border === "none" ? "hairline" : border} className="w-full" >
            <div
              className="flex flex-col items-center justify-center text-center"
              style={{ minHeight: cover ? 520 : "calc(var(--inv-vh, 100svh) - clamp(56px,10vw,128px))", padding: cover ? "26px 20px" : "clamp(48px,8vw,96px) 24px", gap: cover ? 10 : 22 }}
            >
              <div className="relative grid place-items-center" style={{ width: cover ? 132 : "clamp(170px,26vw,240px)", aspectRatio: "1 / 1" }}>
                <Ornament kind={ornament === "none" ? "mandala" : ornament} variant="crest" className="absolute inset-0" />
                <span
                  className="relative grid place-items-center rounded-full"
                  style={{
                    fontFamily: "var(--f-script)",
                    fontSize: sz(cover, 30, "clamp(40px,6vw,56px)"),
                    color: "var(--c-accent)",
                    lineHeight: 1,
                    background: "var(--c-bg)",
                    width: "56%",
                    aspectRatio: "1 / 1",
                    boxShadow: "0 0 0 1px color-mix(in srgb, var(--c-accent) 45%, transparent)",
                  }}
                >
                  {mono}
                </span>
              </div>
              <Lead content={content} cover={cover} />
              <Names content={content} theme={theme} cover={cover} size={[26, "clamp(34px,6.6vw,64px)"]} />
              {(content.partnerOneFamily || content.partnerTwoFamily) && !cover && (
                <div style={{ fontFamily: "var(--f-body)", fontSize: "clamp(14px,2vw,16px)", color: "var(--c-muted)", lineHeight: 1.7, fontStyle: "italic" }}>
                  {content.partnerOneFamily && <p>{content.partnerOneFamily}</p>}
                  {content.partnerTwoFamily && <p>{content.partnerTwoFamily}</p>}
                </div>
              )}
              <Ornament kind="line" className="w-[140px]" />
              <DateLine content={content} cover={cover} />
            </div>
          </BorderFrame>
        </Shell>
      );
    }

    case "portrait": {
      const polaroid = layout.imageShape === "polaroid";
      const left = layout.align === "left";
      return (
        <Shell cover={cover} className="flex flex-col" style={{ padding: cover ? "26px 26px 22px" : "clamp(40px,7vw,90px) clamp(24px,6vw,72px)" }}>
          <PhotoFrame
            src={content.couplePhoto}
            alt={alt}
            shape={polaroid ? "polaroid" : "rect"}
            focus={imageFocus}
            priority={priority}
            className={polaroid ? "self-center" : "w-full"}
            style={{
              height: cover ? (polaroid ? 300 : 320) : polaroid ? "min(64svh, 640px)" : "min(66svh, 680px)",
              width: polaroid ? (cover ? 250 : "min(520px, 86vw)") : undefined,
              transform: polaroid ? "rotate(-2.5deg)" : undefined,
            }}
            sizes="(max-width: 768px) 92vw, 640px"
          />
          {!polaroid && ornament !== "none" && <Ornament kind={ornament} className="mx-auto" style={{ width: cover ? 170 : 260, marginTop: cover ? 12 : 22 }} />}
          <div className={left ? "text-left" : "text-center"} style={{ marginTop: cover ? 14 : 30 }}>
            <p style={{ fontFamily: "var(--f-script)", fontSize: sz(cover, 26, "clamp(32px,5vw,48px)"), color: "var(--c-accent)", lineHeight: 1.1 }}>
              {content.occasion === "save-the-date" ? "Save the date" : content.occasion === "engagement" ? "We're engaged" : "We're getting married"}
            </p>
            <Names content={content} theme={theme} cover={cover} stacked={false} size={[34, "clamp(44px,8.6vw,92px)"]} style={{ textAlign: left ? "left" : "center" }} />
            <div style={{ marginTop: cover ? 8 : 18 }}>
              <DateLine content={content} cover={cover} align={left ? "left" : "center"} long={left && !cover} />
            </div>
            {!cover && (
              <div style={{ marginTop: 22 }}>
                <Message content={content} cover={cover} align={left ? "left" : "center"} />
              </div>
            )}
          </div>
        </Shell>
      );
    }

    case "framed":
    default:
      return (
        <Shell cover={cover} className="flex items-center justify-center" style={{ padding: cover ? 18 : "clamp(24px,5vw,64px)" }}>
          <BorderFrame border={border} className="w-full">
            <div
              className="flex flex-col items-center justify-center text-center"
              style={{ minHeight: cover ? 520 : "calc(var(--inv-vh, 100svh) - clamp(48px,10vw,128px))", padding: cover ? "24px 22px" : "clamp(48px,8vw,96px) 24px", gap: cover ? 12 : 24 }}
            >
              <Ornament kind={ornament} variant="crest" style={{ width: cover ? 54 : 84 }} />
              <Lead content={content} cover={cover} />
              <PhotoFrame
                src={content.couplePhoto}
                alt={alt}
                shape={layout.imageShape}
                focus={imageFocus}
                priority={priority}
                style={{ width: cover ? 128 : "min(260px, 60vw)", aspectRatio: layout.imageShape === "circle" ? "1 / 1" : "3 / 4" }}
              />
              <Names content={content} theme={theme} cover={cover} size={theme.layout.headingCase === "upper" ? [28, "clamp(36px,7vw,68px)"] : [38, "clamp(48px,9vw,90px)"]} />
              <DateLine content={content} cover={cover} />
              <Message content={content} cover={cover} force={showMessage} width="30ch" />
            </div>
          </BorderFrame>
        </Shell>
      );
  }
}

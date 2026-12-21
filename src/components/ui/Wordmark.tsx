import Link from "next/link";

interface WordmarkProps {
  className?: string;
  tone?: "dark" | "light";
  href?: string | null;
}

/** Typographic lockup: a small engraved monogram beside the serif name. */
export default function Wordmark({ className = "", tone = "dark", href = "/" }: WordmarkProps) {
  const color = tone === "dark" ? "text-espresso" : "text-ivory";
  const mark = (
    <span className={`inline-flex items-center gap-2.5 ${color} ${className}`}>
      <svg viewBox="0 0 32 32" className="h-7 w-7 shrink-0" fill="none" aria-hidden="true">
        <path d="M16 2.5c4.2 3 6.6 7.4 6.6 13.5S20.2 26.5 16 29.5C11.8 26.5 9.4 22.1 9.4 16S11.8 5.5 16 2.5Z" stroke="currentColor" strokeWidth="1" />
        <path d="M3 16c3-4.2 7.4-6.6 13-6.6S26 11.8 29 16c-3 4.2-7.4 6.6-13 6.6S6 20.2 3 16Z" stroke="#B49A70" strokeWidth="1" />
        <circle cx="16" cy="16" r="2" fill="#B49A70" />
      </svg>
      <span className="font-sans text-[20px] font-semibold leading-none tracking-[-0.025em]">Invitelyy</span>
    </span>
  );
  if (href === null) return mark;
  return (
    <Link href={href} aria-label="Invitelyy home" className="inline-flex">
      {mark}
    </Link>
  );
}

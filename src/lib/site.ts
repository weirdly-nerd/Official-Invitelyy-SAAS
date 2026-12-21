export const SITE_NAME = "Invitelyy";
export const SUPPORT_EMAIL = "info@invitelyy.com";

/** Absolute base URL for links, canonical tags and share previews. */
export function siteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  return raw.replace(/\/+$/, "");
}

export function inviteUrl(slug: string): string {
  return `${siteUrl()}/invite/${slug}`;
}

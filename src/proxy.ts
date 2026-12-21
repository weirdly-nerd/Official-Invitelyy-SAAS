import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  const host = request.headers.get("host") || "";
  const { pathname } = request.nextUrl;

  // Subdomain routing: slug.invitelyy.com → rewrite to /api/invite-page/slug
  // Also handle slug.invitelyy.localhost for local dev
  const match = host.match(
    /^([a-z0-9](?:[a-z0-9-]*[a-z0-9])?)\.invitelyy\.(com|localhost(?::\d+)?)$/i
  );

  if (match) {
    const slug = match[1];

    // Don't rewrite API, static, or image routes
    if (
      pathname.startsWith("/api/") ||
      pathname.startsWith("/_next/") ||
      pathname.startsWith("/templates/") ||
      pathname.startsWith("/assets/") ||
      pathname.startsWith("/fonts/")
    ) {
      return NextResponse.next();
    }

    // Root path → the invitation page (renders both v2 and legacy invitations)
    if (pathname === "/" || pathname === "") {
      const url = request.nextUrl.clone();
      url.pathname = `/invite/${slug}`;
      return NextResponse.rewrite(url);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)",
  ],
};

import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  const base = siteUrl();
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/dashboard", "/admin", "/api/", "/create", "/preview/live", "/login", "/register"] }],
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}

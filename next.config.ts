import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV !== "production";

/**
 * Content Security Policy for the app. Legacy static invitation themes
 * under /api/invite-page are excluded: they are self-contained bundles
 * with their own asset needs.
 */
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""} https://checkout.razorpay.com https://accounts.google.com`,
  "style-src 'self' 'unsafe-inline' https://accounts.google.com",
  // OpenStreetMap draws the map used to choose a venue.
  "img-src 'self' data: blob: https://res.cloudinary.com https://*.googleusercontent.com https://tile.openstreetmap.org",
  "font-src 'self' data:",
  // One interactive design makes its own string sounds in the browser.
  "media-src 'self' blob:",
  "connect-src 'self' https://api.razorpay.com https://lumberjack.razorpay.com https://accounts.google.com",
  "frame-src 'self' https://maps.google.com https://www.google.com https://api.razorpay.com https://checkout.razorpay.com https://accounts.google.com",
  "frame-ancestors 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join("; ");

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(self)" },
  ...(isDev ? [] : [{ key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" }]),
];

const nextConfig: NextConfig = {
  cacheComponents: false,
  images: {
    remotePatterns: [{ protocol: "https", hostname: "res.cloudinary.com" }],
    formats: ["image/avif", "image/webp"],
  },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // Lettering for the interactive designs; a changed font gets a new file name.
      { source: "/interactive/shared/fonts/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] },
      {
        source: "/((?!api/invite-page).*)",
        headers: [
          { key: "Content-Security-Policy", value: csp },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
        ],
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;

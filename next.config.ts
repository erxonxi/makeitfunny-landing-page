import type { NextConfig } from "next";

type RemotePattern = NonNullable<
  NonNullable<NextConfig["images"]>["remotePatterns"]
>[number];

/** Allow next/image to optimise uploads from the configured CMS. */
function cmsImagePatterns(): RemotePattern[] {
  const patterns: RemotePattern[] = [
    {
      protocol: "https",
      hostname: "cms.makeitfunny.es",
      pathname: "/uploads/**",
    },
  ];
  const raw = process.env.NEXT_PUBLIC_CMS_API_URL;
  if (!raw) return patterns;
  try {
    const url = new URL(raw);
    patterns.push({
      protocol: url.protocol.replace(":", "") as "http" | "https",
      hostname: url.hostname,
      port: url.port,
      pathname: "/uploads/**",
    });
  } catch {
    console.warn(`NEXT_PUBLIC_CMS_API_URL no es una URL válida: ${raw}`);
  }
  return patterns;
}

const nextConfig: NextConfig = {
  output: "standalone",
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: cmsImagePatterns(),
  },
  // The old site had one page per section.
  async redirects() {
    return [
      { source: "/music", destination: "/#musica", permanent: true },
      { source: "/bio", destination: "/#bio", permanent: true },
      { source: "/events", destination: "/#fechas", permanent: true },
      { source: "/contact", destination: "/#booking", permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
    ];
  },
};

export default nextConfig;

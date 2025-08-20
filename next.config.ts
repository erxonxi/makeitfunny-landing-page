import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  images: {
    remotePatterns: [
      process.env.NODE_ENV === "production"
        ? {
            protocol: "https",
            hostname: "cms.makeitfunny.es",
          }
        : {
            protocol: "http",
            hostname: "localhost",
          },
    ],
  },
};

export default nextConfig;

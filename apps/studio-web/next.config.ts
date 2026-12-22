import type { NextConfig } from "next";

// The Ember & Oak restaurant demo runs as a separate Next.js build but is
// served as a page of this site via a zone rewrite, so visitors stay on
// haricreatives.tech. In dev it is the local Ember server; in production set
// EMBER_ZONE_ORIGIN to the Ember deployment's origin (no trailing slash).
const emberOrigin = process.env.EMBER_ZONE_ORIGIN ?? "http://localhost:3002";
const EMBER_ZONE_PATH = "/experiences/restaurant/ember";

const nextConfig: NextConfig = {
  images: {
    formats: ["image/webp"],
  },
  async rewrites() {
    return [
      { source: EMBER_ZONE_PATH, destination: `${emberOrigin}${EMBER_ZONE_PATH}` },
      {
        source: `${EMBER_ZONE_PATH}/:path*`,
        destination: `${emberOrigin}${EMBER_ZONE_PATH}/:path*`,
      },
    ];
  },
};

export default nextConfig;

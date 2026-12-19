import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "http",
        hostname: "localhost",
        port: "4010",
        pathname: "/api/v1/media/**",
      },
      {
        protocol: "http",
        hostname: "127.0.0.1",
        port: "4010",
        pathname: "/api/v1/media/**",
      },
    ],
  },
};

export default nextConfig;

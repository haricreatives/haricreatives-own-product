import type { NextConfig } from "next";
import { BASE_PATH } from "./zone";

const nextConfig: NextConfig = {
  // Served as a zone under the hub at BASE_PATH (see zone.ts).
  basePath: BASE_PATH,
};

export default nextConfig;

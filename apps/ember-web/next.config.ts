import type { NextConfig } from "next";
import { BASE_PATH } from "./zone";

const nextConfig: NextConfig = {
  // Served as a zone under the hub at BASE_PATH (see zone.ts). basePath puts
  // every route and _next asset (and the public folder) under that prefix, so
  // the hub can proxy the whole subtree. Image srcs must include BASE_PATH
  // explicitly — see app/page.tsx (neither raw <img> nor next/image's optimizer
  // url param get basePath added automatically).
  basePath: BASE_PATH,
  // All imagery is served locally from /public/images, so no remote patterns
  // are required.
};

export default nextConfig;

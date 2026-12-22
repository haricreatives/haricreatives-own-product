/**
 * Ember & Oak is served as a Next.js "zone" under the HARICREATIVES hub:
 * the hub (studio-web) rewrites this path to the Ember deployment, so visitors
 * stay on haricreatives.tech and Ember reads as just a page of the one site.
 *
 * This is Ember's basePath — every route and asset lives under it. The hub's
 * rewrite in apps/studio-web/next.config.ts must target this same path, and the
 * hub's "Open Ember & Oak" link points here.
 */
export const BASE_PATH = "/experiences/restaurant/ember";

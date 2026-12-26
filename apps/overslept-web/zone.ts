/**
 * Overslept is served as a Next.js "zone" under the HARICREATIVES hub, the same
 * way Ember & Oak is: the hub rewrites this path to the Overslept deployment.
 *
 * This is the app's basePath, so every route and asset lives under it. Next adds
 * it to routes and _next files by itself, but not to a plain image src: use
 * `asset()` for anything in the public folder.
 */
export const BASE_PATH = "/experiences/bakery/overslept";

export const asset = (path: string) => `${BASE_PATH}${path}`;

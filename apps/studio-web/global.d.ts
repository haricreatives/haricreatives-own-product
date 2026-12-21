// Allow side-effect imports of global stylesheets (the Tailwind v4 entry at
// app/globals.css). Without this, `next build`'s type-check fails with TS2882
// — "Cannot find module or type declarations for side-effect import" — under
// moduleResolution "bundler". This project uses no CSS Modules, so a broad
// declaration is safe.
declare module "*.css";

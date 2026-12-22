# Pending works

Tasks parked to pick up later. Newest first.

---

## Ember & Oak zone — finish the production proxy (custom subdomain)

**Status:** everything built, pushed and deployed; blocked on one Vercel quirk.

The restaurant demo (`apps/ember-web`) is wired as a Next.js zone so it opens as
a page of the identity site at **`/experiences/restaurant/ember`** (the hub
rewrites that path to the Ember deployment — see `apps/studio-web/next.config.ts`
`EMBER_ZONE_ORIGIN` and `apps/ember-web/zone.ts` `basePath`). It works end-to-end
locally. Two Vercel projects exist:
- **hub:** `haricreatives-own-product` (serves `www.haricreatives.tech`)
- **ember:** `haricreatives-own-product-336x` (root 404s by design; lives at
  `.../experiences/restaurant/ember`)

**The blocker:** pointing the hub's `EMBER_ZONE_ORIGIN` at the Ember
`*.vercel.app` URL fails in production with `404 DNS_HOSTNAME_RESOLVED_PRIVATE` —
Vercel resolves a sibling project's `.vercel.app` host to a private IP during a
server-side rewrite and its SSRF guard blocks it. The Ember site itself is public
and healthy (loads fine directly in a browser).

**To finish (custom subdomain fix — keeps the two-build setup, hidden from
visitors):**

1. Ember project (`...-336x`) → Settings → **Domains** → add
   `ember.haricreatives.tech`. Vercel shows a **CNAME** (`ember` →
   `cname.vercel-dns.com`).
2. In **Hostinger DNS** add that CNAME; wait for Vercel to show ✅ Valid.
3. Hub project (`haricreatives-own-product`) → Settings → Environment Variables →
   set **`EMBER_ZONE_ORIGIN=https://ember.haricreatives.tech`**.
4. **Redeploy the hub**, then verify
   `https://www.haricreatives.tech/experiences/restaurant/ember`.

**Also (housekeeping):** the Ember project's Production Branch is `main`; set it to
**`Admin-dev`** (Ember → Settings → Environments/Git) so future pushes to
`Admin-dev` auto-deploy Ember too.

**Alternative if the proxy stays painful:** merge `apps/ember-web` into the hub as
real routes (one deployment, no proxy, eliminates this error) — but needs Ember's
global CSS rescoped under a wrapper to avoid clashing with the hub. Bigger job.

Refs: `vercel.com/docs/errors/dns_hostname_resolved_private`. Commits: `dbc4aea`,
`a5cfbed`, `d395b07`, `ef94a5d` (all on `Admin-dev`, pushed).

---

## Contact form — connect email delivery (Resend)

**Status:** code complete, waiting on credentials.

The contact form (`apps/studio-web`) already validates, rate-limits, blocks
spam (honeypot) and emails the enquiry through Resend. It currently reports
"not sent" only because the three mail env vars in `.env.local` are empty.

**To finish:**

1. Create a free Resend account + API key at https://resend.com/api-keys
   (keys start with `re_`).
2. Choose a From address:
   - Quick test: `onboarding@resend.dev` (delivers only to the Resend
     account owner's email, no domain verification needed).
   - Production: verify the domain at https://resend.com/domains, then use
     e.g. `hello@haricreatives.tech`.
3. Fill the three empty values in `apps/studio-web/.env.local` (gitignored):
   - `RESEND_API_KEY=re_...`
   - `CONTACT_TO_EMAIL=` (inbox where enquiries land)
   - `CONTACT_FROM_EMAIL=` (verified sender, or onboarding@resend.dev)
4. Restart the dev server and submit a test enquiry to confirm delivery.
5. **Production:** set the same three vars in the hosting dashboard
   (e.g. Vercel → Settings → Environment Variables), not just `.env.local`.

**Relevant files:** `apps/studio-web/lib/email.ts` (Resend call; now logs the
provider's error reason to the server on failure), `apps/studio-web/app/api/contact/route.ts`,
`apps/studio-web/.env.example`. Setup landed in commit `e57a768`.

---

## Smaller open items (optional)

- **Social profiles:** footer shows LinkedIn + GitHub (real). If Instagram/
  X/Dribbble/etc. accounts exist, add them to `socials` in
  `apps/studio-web/data/site.ts`.
- **Résumé download:** the About page "Download Résumé" button was swapped to
  "View GitHub" because no PDF existed. To restore a download, drop
  `apps/studio-web/public/hari-creatives-resume.pdf` and point the button back.
- **Pre-existing TS warnings** (not from this work): `tsc --noEmit` flags a
  CSS side-effect import in `app/layout.tsx` (a tsc-vs-Next quirk) and a
  `first/last` nullability warning in `components/layout/site-header.tsx`.
  `next build` handles the project correctly; clean these up if desired.

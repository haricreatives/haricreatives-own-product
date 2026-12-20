# HARI CREATIVES — Landing Page Asset Pack

This pack contains the visual assets and implementation reference for the HARI CREATIVES personal creative-studio landing page.

## Included
- `images/hero/hero-architectural-arch.webp` — cinematic hero visual (1920×1620).
- `images/industries/` — ten square industry showcase images (1200×1200): bakery, restaurant, real estate, fashion/e-commerce, hotel/resort, healthcare, corporate, SaaS, creative agency, education.
- `images/backgrounds/` — atmospheric section background.
- `icons/` — ten editable SVG line icons.
- `design-system/tokens.css` — CSS variables and Google Fonts imports.
- `design-reference/` — generated visual reference images.

## Brand direction
**Brand:** HARI CREATIVES  
**Positioning:** Founder-led independent creative studio / full-stack developer.  
**Tagline:** We don't just build websites. We create digital experiences.  
**Palette:** Obsidian `#0B0B0B`, Surface `#151514`, Surface 2 `#1F1E1A`, Muted Gold `#C6A66B`, Warm Ivory `#F3F0E8`, Muted Text `#8B8A83`, Teal Status `#20B49A`.

## Typography
Use **Manrope** for navigation, headings, body copy, buttons and UI. Use **Playfair Display Italic** only for the highlighted phrase in the hero and occasional editorial accents. Fonts load from Google Fonts via the included CSS import; for self-hosting, download the licensed font files from Google Fonts and place them in `fonts/`.

### Desktop type scale
| Element | Size | Line height | Weight |
|---|---:|---:|---:|
| Hero H1 | 64–72px | 1.05–1.10 | 700–800 |
| Hero accent | 64–72px | 1.10 | 400 italic (Playfair) |
| Section H2 | 44–48px | 1.15–1.2 | 700 |
| Section H3 | 28–32px | 1.25–1.3 | 600–700 |
| Card title | 18–20px | 1.35–1.4 | 600 |
| Body lead | 18px | 1.6 | 400 |
| Body | 15–16px | 1.6 | 400 |
| Navigation / buttons | 14–16px | 1.4 | 600 |
| Caption / label | 12–13px | 1.5 | 500 |

### Responsive typography
| Element | Desktop ≥1200 | Tablet 768–1199 | Mobile <768 |
|---|---:|---:|---:|
| Hero H1 | 64–72px | 48–56px | 36–42px |
| Hero accent | 64–72px | 48–56px | 36–42px |
| Section H2 | 44–48px | 36–40px | 30–34px |
| Section H3 | 28–32px | 24–28px | 22–24px |
| Body | 15–16px | 15px | 14–15px |

## Layout and spacing
- Max content width: 1440px; centered.
- Desktop side padding: 64–80px; tablet: 32px; mobile: 20–24px.
- Header height: 80–88px desktop; 68–72px mobile.
- Hero: 620–700px minimum desktop; stack text and visual on mobile.
- Industry grid: 5 columns wide desktop, 2 columns tablet, 1–2 columns mobile.
- Card image ratio: 4:3 or 16:10; use `object-fit: cover`.
- Card radius: 14–16px; border: 1px solid rgba(243,240,232,.14).
- Buttons: 52–56px height, 12px radius, 24–32px horizontal padding.
- Spacing base: 8px; use 8, 16, 24, 32, 48, 64, 96px.

## Image usage
- Hero image: use as right-side visual or full-bleed background with a strong left-to-right black gradient overlay.
- Industry images: each image maps to its matching category filename. Add a dark bottom gradient behind card titles.
- Avoid placing text inside the source images. All headings and labels should be real HTML text for accessibility and responsive control.
- Optimise images further with Next.js Image or your build pipeline.

## Motion guidance
- Use subtle opacity + 20px vertical reveal on section entry.
- Card hover: image scale 1.04–1.06, gold arrow shift 4px, border becomes slightly warmer.
- Keep hero motion slow and restrained; no continuous distracting effects.
- Respect `prefers-reduced-motion`.

## Homepage content order
1. Header: HARI. CREATIVES / Home / About / Experiences / Services / Contact / Start a Project.
2. Hero: independent creative studio badge; headline; short founder introduction; Explore Experiences and Watch Intro actions.
3. Proof strip: 10+ website experiences / Full-stack design to deployment / Global client focus. Only publish numeric claims that are accurate.
4. Ten Website Experiences grid. Each card should open a complete, separately branded working demo.
5. About Hari: real founder photograph, biography and verified experience.
6. Capabilities: Design, Development, Product Engineering, Deployment & Support.
7. Project CTA and footer.

## Important implementation notes
- Treat all ten showcase brands as clearly labelled concept projects unless commissioned by real clients.
- Use real HTML text, buttons and links; do not use the generated reference screenshot as a website background.
- Ensure mobile menu, contact form, navigation, and demo links work.
- Replace the generated placeholder portrait with your own approved professional photograph.
- Do not publish unsupported metrics or client claims.

## Suggested Next.js asset paths
Copy the `images/` and `icons/` folders into `public/` (for example `public/images/industries/bakery.webp`). Import `design-system/tokens.css` in your global stylesheet.

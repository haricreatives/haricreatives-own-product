# HARI CREATIVES — Design System

## Brand character
Premium · Cinematic · Editorial · Confident · Human · Technically capable.

## Color palette
| Name | Hex | Usage |
|---|---|---|
| Obsidian | `#111210` | Main background |
| Charcoal | `#171816` | Navigation and surfaces |
| Warm Grey | `#2A2A26` | Cards and elevated surfaces |
| Warm Ivory | `#F3F0E8` | Primary text |
| Muted Gold | `#C6A66B` | Accent and primary CTA |
| Stone Grey | `#777873` | Secondary text |
| Teal Accent | `#0E3A36` | Status details |

Use `../design-system/tokens.css` as the CSS token starting point. Maintain readable contrast; gold is an accent, not the default color for long text.

## Typography
- **Manrope:** primary font for headings, body, navigation and UI.
- **Playfair Display:** sparing editorial accent for selected italic phrases.
- Font binaries are not included. Use `next/font/google` or self-host properly licensed font files.

### Desktop type scale
| Role | Size | Weight | Line height |
|---|---:|---:|---:|
| Hero H1 | 64–72px | 700 | 1.05–1.12 |
| H2 section | 44–48px | 700 | 1.15–1.2 |
| H3 | 28–32px | 600–700 | 1.25–1.3 |
| Card title | 18–20px | 600 | 1.35–1.4 |
| Body large | 18px | 400 | 1.6 |
| Body | 15–16px | 400 | 1.6 |
| Small | 13–14px | 400 | 1.5 |
| Eyebrow | 11–12px | 600 | 1.3 |

### Mobile type scale
Hero 36–42px; H2 30–36px; H3 22–26px; card title 16–18px; body 15–16px; small 12–13px. Use `clamp()` for fluid sizing.

## Layout and spacing
- Max content width: 1440px.
- Desktop gutters: 64–80px; tablet: 32–40px; mobile: 20–24px.
- 8px spacing system: 8, 16, 24, 32, 48, 64, 80, 96px.
- Section padding: 96–144px desktop; 64–88px mobile.
- Experience grid: 5 columns wide desktop, 3 laptop, 2 tablet, 1–2 mobile.

## Borders and radii
Fine border: `1px solid rgba(243,240,232,.14)`. Gold border: `rgba(198,166,107,.55)`. Radii: 8px small, 12px medium, 16px large, 20–28px hero/media.

## Buttons
Primary: muted gold background, obsidian text, Manrope 14–16px/600, comfortable padding. Secondary: transparent charcoal, ivory text and subtle border. Hover transitions should be restrained. All controls need visible focus and touch targets around 44px or larger.

## Motion
Use 180–350ms transitions. Cards may lift 3–5px and gently zoom imagery. Reveal sections with opacity/translate only when motion is enabled. Respect `prefers-reduced-motion`; never scroll-jack.

## Image treatment
Use local WebP assets, `object-fit: cover`, intentional focal points and subtle overlays only when needed. Text must remain HTML, not embedded in images. Do not use the ten-image collage as individual card imagery.

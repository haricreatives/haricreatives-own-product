# Asset Map

All paths are relative to the `hari-creatives-landing-assets/` directory.

## Design references
- `design-reference/homepage-concept.png` — homepage visual direction.
- `design-reference/design-system-overview.png` — tokens and component reference.
- `design-reference/landing-page-layout-reference.png` — alternate landing page layout.

Use these as visual references, not as full-page backgrounds.

## Images
- `images/hero/hero-architectural-arch.webp` — primary hero visual.
- `images/backgrounds/dark-gold-atmosphere.webp` — optional atmospheric background.
- `images/industries/bakery.webp`
- `images/industries/restaurant.webp`
- `images/industries/real-estate.webp`
- `images/industries/fashion-ecommerce.webp`
- `images/industries/hotel-resort.webp`
- `images/industries/healthcare-clinic.webp`
- `images/industries/corporate-business.webp`
- `images/industries/saas-technology.webp`
- `images/industries/creative-agency.webp`
- `images/industries/education-elearning.webp`

## Icons and tokens
- `icons/` contains category SVG icons.
- `design-system/tokens.css` contains starter CSS custom properties.

## Fonts
Manrope and Playfair Display are specified, but font binaries are not included. Load via `next/font/google` or self-host appropriately licensed files. Prefer `next/font` for performance.

## Suggested Next.js public directory
Copy `images/` and `icons/` into:
```text
public/
  images/
    hero/
    backgrounds/
    industries/
  icons/
```
Keep reference mockups and documentation outside the public directory unless needed at runtime.

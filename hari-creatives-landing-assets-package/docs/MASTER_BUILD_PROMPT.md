# HARI CREATIVES — Master Website Build Prompt

Build a production-quality personal portfolio and client-acquisition website for **HARI CREATIVES** at `https://haricreatives.tech/`.

## Brand and objective
HARI CREATIVES is a founder-led independent creative and full-stack development brand. Present it as a premium personal studio where clients work directly with Hari—not as a fictitious large agency.

**Tagline:** We don't just build websites. We create digital experiences.

The website must introduce Hari, communicate his design and engineering capabilities, showcase ten distinct industry website concepts, and convert visitors into qualified project enquiries.

## Visual direction
- Dark, cinematic, premium and editorial.
- Obsidian/charcoal backgrounds, warm ivory text and muted gold accents.
- Use gold selectively for highlighted words, borders, icons and primary CTAs.
- Spacious layouts, thin borders, subtle gradients and strong imagery.
- Avoid generic templates, excessive glow, neon gradients and unnecessary motion.

## Homepage sequence
1. Header: HARI. CREATIVES wordmark; Home, About, Experiences, Services, Contact; Start a Project CTA.
2. Hero: “We don't just build websites. We create digital experiences.” Include a concise founder introduction, Explore Experiences CTA and About Hari CTA.
3. Proof strip: ten website concepts, full-stack capability, global client focus. Do not imply ten client projects.
4. Ten Website Experiences grid.
5. About Hari with a real founder photo supplied by the user.
6. Capabilities: Design & Experience, Development, Product Engineering, Deployment & Support.
7. Process: Discover, Define, Design, Build, Launch.
8. Contact CTA and functional enquiry form.
9. Footer and social links.

## Ten experience categories
Bakery & Patisserie; Restaurant & Hospitality; Real Estate; Fashion & E-commerce; Hotels & Resorts; Healthcare & Clinics; Corporate & Business; SaaS & Technology; Creative & Agency; Education & E-learning.

Each card must open a real demo route. Until a demo exists, show “Coming soon”; never use dead `#` links. Each demo must have its own brand identity, typography, palette, content and relevant interactions—not merely a recolored copy of one template.

## Content and honesty
Use `CONTENT_COPY.md` as the initial copy source. Verify all experience claims before publishing. Do not invent clients, testimonials, awards, project results, team members, phone numbers or email addresses. Clearly label fictional work as concept/demo projects.

## Technical requirements
- Next.js App Router, React, TypeScript and Tailwind CSS.
- Reusable, data-driven experience cards.
- Server components by default; client components only when interaction requires them.
- Use supplied local WebP images and SVG icons.
- Start from `design-system/tokens.css`.
- Responsive at 360, 390, 768, 1024, 1280 and 1440+ px.
- Accessible semantic HTML, keyboard navigation, visible focus and reduced-motion support.
- Optimized images/fonts and good Core Web Vitals.
- Working contact form with client/server validation and configured email delivery.
- No secrets in client-side code.

## Definition of done
The homepage matches the supplied visual references in hierarchy and mood; all links work; ten demo cards have valid destinations or a clear coming-soon state; contact works; founder content is factual; mobile, keyboard and reduced-motion experiences are polished.

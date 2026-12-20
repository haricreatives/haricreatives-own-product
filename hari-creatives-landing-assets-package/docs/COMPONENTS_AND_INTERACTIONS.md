# Components and Interaction Specification

## SiteHeader
Wordmark left; desktop navigation; Start a Project CTA. Optional translucent sticky treatment. Mobile menu must support keyboard operation, Escape to close and focus management.

## HeroSection
Eyebrow, two-line headline with serif accent phrase, supporting paragraph, primary and secondary CTAs, architectural hero image and three proof points. On mobile, stack content and image without clipping.

## ExperienceCard
Industry image, matching SVG icon, category name, short description and Explore affordance. Hover can gently zoom the image and lift the card. Entire card is a semantic link only when a valid demo exists. Keyboard focus must be clearly visible.

## AboutSection
Use a real founder photo supplied by the user. Include concise biography and only verified experience facts.

## CapabilitiesSection
Four outcome-led capability groups. Technology names may appear as supporting details, not the main sales message.

## ProcessSection
Discover, Define, Design, Build and Launch. Explain each step in language non-technical clients understand.

## Contact form
Suggested fields: name (required), email (required), business/brand (optional), project type (optional), budget range (optional), project details (required).
- Clear labels and inline validation.
- Server-side validation and spam protection.
- Accessible success/error messages.
- No secrets in client code.
- Avoid collecting unnecessary sensitive personal information.

## Motion and accessibility
Use CSS for simple hover states; use GSAP or Framer Motion only where it adds value. Respect `prefers-reduced-motion`, avoid scroll-jacking, and ensure touch and keyboard usability.

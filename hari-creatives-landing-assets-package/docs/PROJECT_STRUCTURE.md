# Suggested Next.js Project Structure

```text
src/
  app/
    layout.tsx
    page.tsx
    globals.css
    about/page.tsx
    experiences/page.tsx
    experiences/[slug]/page.tsx
    services/page.tsx
    contact/page.tsx
    api/contact/route.ts
  components/
    layout/SiteHeader.tsx
    layout/SiteFooter.tsx
    layout/MobileNavigation.tsx
    home/HeroSection.tsx
    home/ProofStrip.tsx
    home/ExperiencesSection.tsx
    home/AboutSection.tsx
    home/CapabilitiesSection.tsx
    home/ProcessSection.tsx
    home/ContactCTA.tsx
    experiences/ExperienceCard.tsx
    experiences/ExperienceGrid.tsx
    ui/Button.tsx
    ui/SectionHeading.tsx
    ui/Container.tsx
  data/experiences.ts
  lib/validation.ts
  lib/email.ts
  types/experience.ts
public/
  images/
  icons/
```

## Implementation notes
- Use App Router and server components by default.
- Add `"use client"` only when state, event handlers or browser APIs are required.
- Keep experience data in `data/experiences.ts` and render using reusable components.
- Use typed slugs and explicit destinations.
- Use `next/image` with correct `sizes` values.
- Validate contact submissions on client and server.
- Store provider credentials in environment variables; never commit secrets.
- Avoid adding a database or microservices to a simple portfolio unless real requirements justify them.

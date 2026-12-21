export const site = {
  name: "HARICREATIVES",
  domain: "haricreatives.tech",
  // www is the canonical host (the apex 308-redirects to it). Vercel's
  // NEXT_PUBLIC_SITE_URL env var should match this; the fallback does too.
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.haricreatives.tech",
  tagline: "We don't just build websites. We create digital experiences.",
  positioning: "Independent Creative Studio",
  founder: "Hari",
  description:
    "HARICREATIVES is an independent creative studio by Hari (Manikandan Durairaj) — premium website design, digital experiences and full-stack development for businesses worldwide.",
} as const;

export const navItems = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/experiences", label: "Experiences" },
  { href: "/services", label: "Services" },
  { href: "/contact", label: "Contact" },
] as const;

export const footerLegal = [
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms of Service" },
  { href: "/cookies", label: "Cookie Policy" },
  { href: "/disclaimer", label: "Disclaimer" },
] as const;

// Real profiles only — add more (Instagram, X, Dribbble, …) here with their
// real URLs when those accounts exist. A "#" placeholder is a dead link.
export const socials = [
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/manikandan-durairaj-281b1b180/",
    icon: "linkedin",
  },
  { label: "GitHub", href: "https://github.com/Manikandan-code-source", icon: "github" },
] as const;

export const capabilities = [
  {
    title: "Design & Experience",
    body: "Thoughtful interfaces, clear journeys and considered visual systems that help a visitor understand the business and take the next step.",
  },
  {
    title: "Website Development",
    body: "Modern, responsive websites engineered for performance, accessibility and long-term maintainability.",
  },
  {
    title: "Full-Stack & Product Engineering",
    body: "From concept and architecture to a working digital product, including the pages, data and workflows a business actually uses.",
  },
  {
    title: "Deployment & Ongoing Support",
    body: "Reliable releases, practical integrations and ongoing technical care after the site is live.",
  },
] as const;

export const processSteps = [
  {
    number: "01",
    title: "Discover",
    body: "Understand the business, audience, goals and constraints before any design decisions are made.",
  },
  {
    number: "02",
    title: "Define",
    body: "Agree on scope, priorities, content and what success should look like for the project.",
  },
  {
    number: "03",
    title: "Design",
    body: "Shape the visual direction and user experience so the site feels specific to the brand.",
  },
  {
    number: "04",
    title: "Build",
    body: "Develop, integrate and test the experience across devices, with working journeys rather than static mockups.",
  },
  {
    number: "05",
    title: "Launch",
    body: "Deploy, check the live site and support the release so the business can start using it with confidence.",
  },
] as const;

export const projectTypes = [
  "Bakery & Patisserie",
  "Restaurant & Hospitality",
  "Real Estate",
  "Fashion & E-commerce",
  "Hotels & Resorts",
  "Healthcare & Clinics",
  "Corporate & Business",
  "SaaS & Technology",
  "Creative & Agency",
  "Education & E-learning",
  "Other",
] as const;

export const budgetRanges = [
  "To be discussed",
  "Under ₹75,000",
  "₹75,000 – ₹2,00,000",
  "₹2,00,000 – ₹5,00,000",
  "₹5,00,000+",
] as const;

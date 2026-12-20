export type ExperienceStatus = "live" | "coming-soon";

export type Experience = {
  slug: string;
  number: string;
  name: string;
  shortName: string;
  description: string;
  /** One-line "what's inside" hook, revealed on hover/focus. */
  teaser: string;
  /** Per-industry identity accent (hex). */
  accent: string;
  /** Bento emphasis: "wide" spans two columns on desktop. */
  tile?: "wide";
  image: string;
  imageAlt: string;
  icon: string;
  href: string;
  status: ExperienceStatus;
  demoName?: string;
  demoUrl?: string;
};

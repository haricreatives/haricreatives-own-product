export type ExperienceStatus = "live" | "coming-soon";

export type Experience = {
  slug: string;
  number: string;
  name: string;
  shortName: string;
  description: string;
  image: string;
  imageAlt: string;
  icon: string;
  href: string;
  status: ExperienceStatus;
  demoName?: string;
  demoUrl?: string;
};

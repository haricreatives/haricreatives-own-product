import type { Metadata } from "next";
import { AboutSection } from "@/components/home/about-section";
import { CapabilitiesSection } from "@/components/home/capabilities-section";
import { ContactSection } from "@/components/home/contact-section";
import { ExperiencesSection } from "@/components/home/experiences-section";
import { HeroSection } from "@/components/home/hero-section";
import { HeroShowreel } from "@/components/home/hero-showreel";
import { ProcessSection } from "@/components/home/process-section";
import { ProofStrip } from "@/components/home/proof-strip";
import { Marquee } from "@/components/motion/marquee";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

const stack = [
  "Next.js",
  "React",
  "TypeScript",
  "PostgreSQL",
  "Prisma",
  "GSAP",
  "Tailwind CSS",
  "Framer Motion",
] as const;

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <HeroShowreel />
      <ProofStrip />
      <Marquee items={stack} />
      <ExperiencesSection />
      <AboutSection />
      <CapabilitiesSection />
      <ProcessSection />
      <ContactSection />
    </>
  );
}

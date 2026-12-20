import type { Metadata } from "next";
import { AboutSection } from "@/components/home/about-section";
import { CapabilitiesSection } from "@/components/home/capabilities-section";
import { ContactSection } from "@/components/home/contact-section";
import { ExperiencesSection } from "@/components/home/experiences-section";
import { HeroSection } from "@/components/home/hero-section";
import { ProcessSection } from "@/components/home/process-section";
import { ProofStrip } from "@/components/home/proof-strip";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <ProofStrip />
      <ExperiencesSection />
      <AboutSection />
      <CapabilitiesSection />
      <ProcessSection />
      <ContactSection />
    </>
  );
}

import { ClosingCta } from "@/components/home/closing-cta";
import { FeaturedProjects } from "@/components/home/featured-projects";
import { HeroSection } from "@/components/home/hero-section";
import { DesignPositionSection } from "@/components/home/design-position-section";
import { StorySection } from "@/components/home/story-section";

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <StorySection />
      <FeaturedProjects />
      {/* Properties, investment, and insights sections are upcoming. */}
      <DesignPositionSection />
      <ClosingCta />
    </>
  );
}

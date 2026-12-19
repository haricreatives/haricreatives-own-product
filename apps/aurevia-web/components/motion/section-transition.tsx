"use client";

import { sectionPresets, type SectionPreset } from "@/components/motion/motion-config";
import { ScrollReveal } from "@/components/motion/scroll-reveal";

type SectionTransitionProps = {
  preset: SectionPreset;
  children: React.ReactNode;
  className?: string;
};

export function SectionTransition({ preset, children, className }: SectionTransitionProps) {
  const settings = sectionPresets[preset];
  return (
    <ScrollReveal className={className} y={settings.y} duration={settings.duration}>
      {children}
    </ScrollReveal>
  );
}

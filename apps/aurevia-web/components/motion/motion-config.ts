export const motionTokens = {
  duration: {
    micro: 0.22,
    ui: 0.38,
    reveal: 0.85,
    cinematic: 1.2,
    section: 1.05,
  },
  distance: {
    text: 28,
    content: 22,
    imageScale: 1.06,
    sceneScale: 1.12,
    parallax: 4,
  },
  stagger: {
    text: 0.035,
    group: 0.13,
  },
  ease: {
    out: "power3.out",
    soft: "power2.out",
    expo: "expo.out",
    ui: [0.22, 1, 0.36, 1] as const,
  },
  scroll: {
    start: "top 82%",
  },
} as const;

export const sectionPresets = {
  story: { y: 24, duration: motionTokens.duration.reveal, stagger: 0.12 },
  project: { y: 22, duration: motionTokens.duration.reveal, stagger: 0.14 },
  property: { y: 18, duration: 0.75, stagger: 0.1 },
  philosophy: { y: 26, duration: 0.95, stagger: 0.12 },
  invest: { y: 16, duration: 0.7, stagger: 0.08 },
  insight: { y: 20, duration: 0.8, stagger: 0.1 },
  closing: { y: 24, duration: motionTokens.duration.section, stagger: 0.14 },
  footer: { y: 12, duration: 0.6, stagger: 0.06 },
} as const;

export type SectionPreset = keyof typeof sectionPresets;

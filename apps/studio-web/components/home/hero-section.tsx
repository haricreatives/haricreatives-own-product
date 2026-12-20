"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { gsap, ScrollTrigger, SplitText, registerGsap } from "@/lib/gsap";

export function HeroSection() {
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    registerGsap();
    const root = rootRef.current;
    if (!root) return;

    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const heading = root.querySelector<HTMLHeadingElement>("#hero-heading");
      const rise = root.querySelectorAll<HTMLElement>("[data-rise]");
      const image = root.querySelector<HTMLElement>(".hero-visual img");

      // Headline: words rise out of masked lines.
      let split: SplitText | null = null;
      if (heading) {
        split = new SplitText(heading, { type: "lines,words", linesClass: "hero-line" });
        gsap.set(split.words, { yPercent: 118 });
      }
      gsap.set(rise, { y: 26, autoAlpha: 0 });

      const tl = gsap.timeline({ delay: 1.35, defaults: { ease: "power3.out" } });
      if (split) {
        tl.to(split.words, { yPercent: 0, duration: 1, stagger: 0.045 }, 0);
      }
      tl.to(rise, { y: 0, autoAlpha: 1, duration: 0.9, stagger: 0.12 }, 0.35);

      // Slow parallax drift + scale on the photograph as the hero scrolls away.
      if (image) {
        gsap.fromTo(
          image,
          { scale: 1.12, yPercent: -3 },
          {
            scale: 1,
            yPercent: 6,
            ease: "none",
            scrollTrigger: { trigger: root, start: "top top", end: "bottom top", scrub: true },
          },
        );
      }

      return () => {
        split?.revert();
      };
    });

    return () => {
      mm.revert();
      ScrollTrigger.getAll().forEach((trigger) => {
        if (trigger.trigger === root) trigger.kill();
      });
    };
  }, []);

  return (
    <section className="hero" aria-labelledby="hero-heading" ref={rootRef}>
      <div className="hero-visual">
        <Image
          src="/images/hero/hero-tree-glow.webp"
          alt="A golden-lit tree on mossy rocks over still water, sunbeams streaming through an arch into warm light."
          fill
          priority
          sizes="100vw"
        />
      </div>
      <div className="hero-glow" aria-hidden="true" />
      <div className="wrap hero-copy">
        <p className="hero-pill" data-rise>
          <i aria-hidden="true" />
          Independent Creative Studio
        </p>
        <h1 id="hero-heading">
          We don&apos;t just build websites.
          <em>We create digital experiences.</em>
        </h1>
        <p data-rise>
          I&apos;m Hari — a full-stack developer and creative technologist, crafting premium websites, web applications
          and digital products for businesses around the world.
        </p>
        <div className="hero-actions" data-rise>
          <Link className="btn btn-primary" href="/experiences">
            Explore Experiences
            <span aria-hidden="true">→</span>
          </Link>
          <Link className="hero-play" href="/about">
            <span className="hero-play-ring" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor">
                <path d="M8 5v14l11-7z" />
              </svg>
            </span>
            About Hari
          </Link>
        </div>
        <div className="hero-scroll-cue" data-rise aria-hidden="true">
          <span>Scroll</span>
          <i />
        </div>
      </div>
    </section>
  );
}

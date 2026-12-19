"use client";

import gsap from "gsap";
import { ArrowUpRight, ChevronDown, Play } from "lucide-react";
import Link from "next/link";
import { useLayoutEffect, useRef } from "react";
import { motionTokens } from "@/components/motion/motion-config";
import { registerGsap } from "@/components/motion/register-gsap";
import { mediaUrl } from "@/lib/media";

function HeroLine({ children }: { children: React.ReactNode }) {
  return (
    <span className="hero-line" data-hero-line>
      <span data-line-inner>{children}</span>
    </span>
  );
}

function GoldWord({ children }: { children: React.ReactNode }) {
  return <span className="hero-gold">{children}</span>;
}

export function HeroSection() {
  const root = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    registerGsap();
    const scope = root.current;
    if (!scope) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;

    const shell = document.querySelector<HTMLElement>("[data-site-nav] .nav-shell");
    const context = gsap.context(() => {
      const timeline = gsap.timeline({ defaults: { ease: motionTokens.ease.out } });
      timeline.from("[data-hero-zoom] img", {
        scale: motionTokens.distance.imageScale,
        duration: motionTokens.duration.cinematic,
        transformOrigin: "62% 42%",
      });
      if (shell) {
        timeline.from(shell, {
          y: 10,
          autoAlpha: 0,
          duration: motionTokens.duration.ui,
          clearProps: "opacity,visibility,transform",
        }, 0.04);
      }
      timeline
        .from("[data-hero-kicker]", { y: 12, autoAlpha: 0, duration: 0.6 }, 0.12)
        .from(".hero-lines [data-line-inner]", { yPercent: 100, duration: 0.82, stagger: 0.14 }, 0.2)
        .from("[data-hero-lede]", { y: 12, autoAlpha: 0, duration: 0.7 }, 0.52)
        .from("[data-hero-cta] a", { y: 12, autoAlpha: 0, duration: 0.55, stagger: 0.1 }, 0.92)
        .from("[data-hero-cue]", { y: 8, autoAlpha: 0, duration: 0.55 }, 1.05);

      const desktop = window.matchMedia("(min-width: 1024px)").matches;
      if (desktop) {
        gsap.to("[data-hero-zoom]", {
          yPercent: 2,
          ease: "none",
          scrollTrigger: {
            trigger: scope,
            start: "top top",
            end: "bottom top",
            scrub: 0.6,
          },
        });
      }
    }, scope);

    return () => context.revert();
  }, []);

  return (
    <section className="hero" data-screen ref={root}>
      <div className="hero-media" data-hero-image>
        <div className="hero-zoom" data-hero-zoom>
          <div className="depth-zoom">
            <img
              src={mediaUrl("aurevia-hero")}
              alt="Concept rendering of a limestone villa at dusk, with warm rooms reflected in a still pool and forested hills behind."
              fetchPriority="high"
            />
          </div>
        </div>
        <div className="hero-shade" />
      </div>
      <div className="hero-stage">
        <div className="hero-copy">
          <p className="hero-kicker" data-hero-kicker>
            Premium real estate developers
          </p>
          <h1 className="display">
            <span className="sr-only">We don't just shape spaces. We shape stories.</span>
            <span className="hero-lines" aria-hidden="true">
              <HeroLine>
                We don&apos;t just shape <GoldWord>spaces.</GoldWord>
              </HeroLine>
              <HeroLine>
                We shape <GoldWord>stories.</GoldWord>
              </HeroLine>
            </span>
          </h1>
          <p className="hero-lede" data-hero-lede>
            Every detail considered. Every space imagined around the people who inhabit it.
          </p>
          <div className="hero-actions" data-hero-cta>
            <Link className="btn btn-gold" href="/projects">
              Explore Projects <ArrowUpRight size={16} aria-hidden />
            </Link>
            <Link className="btn btn-line" href="/about">
              <span className="hero-play" aria-hidden>
                <Play size={10} fill="currentColor" />
              </span>
              Our Vision
            </Link>
          </div>
        </div>
        <a className="scroll-cue" data-hero-cue href="#vision">
          <span className="scroll-cue-rail" aria-hidden>
            <span className="scroll-cue-line" />
            <span className="scroll-cue-orb">
              <ChevronDown size={14} />
            </span>
          </span>
          Scroll to Explore
        </a>
      </div>
    </section>
  );
}

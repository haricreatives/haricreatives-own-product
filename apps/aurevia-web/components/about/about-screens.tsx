"use client";

import gsap from "gsap";
import Image from "next/image";
import Link from "next/link";
import { useLayoutEffect, useRef } from "react";
import { FramedImage } from "@/components/media/framed-image";
import { motionTokens } from "@/components/motion/motion-config";
import { registerGsap } from "@/components/motion/register-gsap";
import { mediaUrl } from "@/lib/media";

const foundations = [
  {
    title: "Place First",
    copy: "Developments that work with the land, not against it.",
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M8 18 3 21l5-13 4 8 3-4 6 9H8z" />
      </svg>
    ),
  },
  {
    title: "Design with Purpose",
    copy: "Architecture that is timeless, functional, and human.",
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="m12.8 2.2-8.6 3.9a1 1 0 0 0 0 1.8l8.6 3.9a2 2 0 0 0 1.7 0l8.5-3.9a1 1 0 0 0 0-1.8l-8.5-3.9a2 2 0 0 0-1.7 0z" />
        <path d="M2.6 12.2 11.2 16a2 2 0 0 0 1.6 0l8.6-3.8" />
        <path d="M2.6 16.7 11.2 20.5a2 2 0 0 0 1.6 0l8.6-3.8" />
      </svg>
    ),
  },
  {
    title: "Built to Endure",
    copy: "Spaces that hold value for generations.",
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M11 20a7 7 0 0 1-1.2-13.9C15.5 5 17 4.5 19 2c1 2 2 4.2 2 8 0 5.5-4.8 10-10 10z" />
        <path d="M2 21c0-3 1.8-5.4 5.1-6 2.4-.5 4.9-2 5.9-3" />
      </svg>
    ),
  },
];

function Line({ children }: { children: React.ReactNode }) {
  return (
    <span className="about-line">
      <span data-line-inner>{children}</span>
    </span>
  );
}

export function AboutScreens() {
  const vision = useRef<HTMLElement>(null);
  const foundation = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    registerGsap();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const desktop = window.matchMedia("(min-width: 1024px)").matches;
    const opening = gsap.context(() => {
      const timeline = gsap.timeline({ defaults: { ease: motionTokens.ease.out } });
      timeline
        .from("[data-about-kicker]", { y: 12, autoAlpha: 0, duration: 0.6 }, 0.08)
        .from("[data-about-title] [data-line-inner]", { yPercent: 110, duration: 0.82, stagger: 0.12 }, 0.16)
        .from("[data-about-lede]", { y: 14, autoAlpha: 0, duration: 0.7 }, 0.42)
        .from("[data-about-frame]", { clipPath: "inset(6% 6% 6% 6%)", duration: motionTokens.duration.reveal }, 0.24)
        .from("[data-about-copy]", { y: 18, autoAlpha: 0, duration: 0.75 }, 0.5);

      if (desktop) {
        gsap.to("[data-about-parallax]", {
          yPercent: 2,
          ease: "none",
          scrollTrigger: {
            trigger: vision.current,
            start: "top bottom",
            end: "bottom top",
            scrub: 0.6,
          },
        });
      }
    }, vision);

    const next = gsap.context(() => {
      const timeline = gsap.timeline({
        defaults: { ease: motionTokens.ease.out },
        scrollTrigger: { trigger: foundation.current, start: motionTokens.scroll.start, once: true },
      });
      timeline
        .from("[data-about-kicker]", { y: 12, autoAlpha: 0, duration: 0.6 }, 0)
        .from("[data-about-title] [data-line-inner]", { yPercent: 110, duration: 0.82, stagger: 0.12 }, 0.12)
        .from("[data-about-lede]", { y: 14, autoAlpha: 0, duration: 0.7 }, 0.32)
        .from("[data-about-frame]", { clipPath: "inset(6% 6% 6% 6%)", duration: motionTokens.duration.reveal }, 0.16)
        .from("[data-about-point]", { y: 16, autoAlpha: 0, duration: 0.65, stagger: 0.12 }, 0.42);

      if (desktop) {
        gsap.to("[data-about-zoom]", {
          yPercent: 2,
          ease: "none",
          scrollTrigger: {
            trigger: foundation.current,
            start: "top bottom",
            end: "bottom top",
            scrub: 0.6,
          },
        });
      }
    }, foundation);

    return () => {
      opening.revert();
      next.revert();
    };
  }, []);

  return (
    <article>
      <section className="about-screen screen page-light" data-screen ref={vision}>
        <div className="about-stage wrap">
          <header className="page-intro">
            <p className="design-kicker" data-about-kicker>
              <span>Our vision</span>
            </p>
            <h1 className="display about-title" data-about-title>
              <Line>Spaces shaped with intention.</Line>
              <Line>
                Places made to <span className="design-gold">endure.</span>
              </Line>
            </h1>
            <p className="prose" data-about-lede>
              That sentence is a position, not a guarantee. Aurevia Estates exists so a prospective client can see how
              HARI CREATIVES would shape a luxury developer’s website. The company, the land, and the homes are
              fictional.
            </p>
          </header>
          <div className="detail-grid about-hold">
            <div data-about-frame data-about-parallax>
              <FramedImage
                className="frame-tall"
                src={mediaUrl("aurevia-story-living")}
                alt="Concept bedroom with warm timber walls and a view toward hills."
                sizes="(min-width: 800px) 42vw, 90vw"
                depth
              />
            </div>
            <div className="prose" data-about-copy>
              <h2 className="display">What we hold</h2>
              <p>
                Meaningful places begin with thoughtful design — balancing architecture, nature, and the everyday
                rituals of life. Shade, a threshold, a room that knows the afternoon: those are the decisions this
                concept cares about.
              </p>
              <p className="muted">
                There is no registered office, no inventory, and no claim of awards. If you are exploring this as a
                portrait of possible work, the enquiry page will show you how a conversation could begin — without
                sending anything.
              </p>
              <Link className="text-link" href="/projects">
                See the three concepts
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="about-foundation screen" data-screen aria-labelledby="about-foundation-title" ref={foundation}>
        <div className="about-foundation-grid">
          <div className="about-foundation-copy">
            <p className="closing-kicker" data-about-kicker>
              <span>Our foundation</span>
            </p>
            <h2 id="about-foundation-title" className="display about-title" data-about-title>
              <Line>A vision rooted</Line>
              <Line>
                in <span className="hero-gold about-gold">lasting value.</span>
              </Line>
            </h2>
            <p data-about-lede>
              Aurevia Estates was imagined by HARI CREATIVES to explore how thoughtful development, timeless design and
              a deep respect for place can come together to create meaningful spaces.
            </p>
            <ul className="about-points">
              {foundations.map((item) => (
                <li className="about-point" data-about-point key={item.title}>
                  <span className="about-icon">{item.icon}</span>
                  <span>
                    <strong>{item.title}</strong>
                    <span>{item.copy}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <figure className="about-foundation-photo" data-about-frame>
            <div data-about-zoom>
              <div className="depth-zoom">
                <Image
                  src="/aurevia/about-foundation.jpg?v=1"
                  alt="A terrace at sunset, with a fire pit, seating, and a view across forested ridges."
                  fill
                  quality={100}
                  unoptimized
                  sizes="(min-width: 900px) 48vw, 92vw"
                />
              </div>
            </div>
          </figure>
        </div>
      </section>
    </article>
  );
}

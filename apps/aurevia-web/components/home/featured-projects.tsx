"use client";

import gsap from "gsap";
import {
  ArrowUpRight,
  Building2,
  ChevronLeft,
  ChevronRight,
  Cloud,
  Leaf,
  Mountain,
  Square,
  Sun,
  Trees,
  Waves,
  type LucideIcon,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useLayoutEffect, useRef, useState } from "react";
import { motionTokens } from "@/components/motion/motion-config";
import { registerGsap } from "@/components/motion/register-gsap";
import { getProject } from "@/data/projects";
import { mediaUrl } from "@/lib/media";

type ShowcasePoint = {
  icon: LucideIcon;
  label: string;
};

type ShowcaseSlide = {
  slug: string;
  position: string;
  copy: "start" | "end";
  shade: "soft" | "firm";
  points: ShowcasePoint[];
};

const slides: ShowcaseSlide[] = [
  {
    slug: "aurevia-hills",
    position: "24% center",
    copy: "end",
    shade: "soft",
    points: [
      { icon: Mountain, label: "Hillside Living" },
      { icon: Leaf, label: "Nature Integrated" },
      { icon: Square, label: "Spacious Layouts" },
    ],
  },
  {
    slug: "aurevia-central",
    position: "72% center",
    copy: "start",
    shade: "firm",
    points: [
      { icon: Waves, label: "Still Water" },
      { icon: Sun, label: "Evening Light" },
      { icon: Building2, label: "Residences" },
    ],
  },
  {
    slug: "aurevia-lakeside",
    position: "center center",
    copy: "end",
    shade: "firm",
    points: [
      { icon: Cloud, label: "Morning Mist" },
      { icon: Mountain, label: "Forested Ridges" },
      { icon: Trees, label: "Open Land" },
    ],
  },
];

const showcase = slides.flatMap((slide) => {
  const project = getProject(slide.slug);
  return project ? [{ ...slide, project }] : [];
});

function splitName(name: string) {
  const words = name.split(" ");
  const accent = words.pop() ?? name;
  return { lead: words.join(" "), accent };
}

export function FeaturedProjects() {
  const root = useRef<HTMLElement>(null);
  const skipSwap = useRef(true);
  const [index, setIndex] = useState(0);
  const count = showcase.length;
  const active = showcase[index] ?? showcase[0];

  useLayoutEffect(() => {
    registerGsap();
    const scope = root.current;
    if (!scope) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;

    const context = gsap.context(() => {
      const timeline = gsap.timeline({
        defaults: { ease: motionTokens.ease.out },
        scrollTrigger: { trigger: scope, start: "top 78%", once: true },
      });

      timeline.from("[data-featured-frame]", { clipPath: "inset(0 0 0 12%)", duration: motionTokens.duration.cinematic }, 0);
      timeline.from("[data-featured-kicker]", { autoAlpha: 0, y: 10, duration: 0.6 }, 0.18);
      timeline.from("[data-featured-title] [data-line-inner]", { yPercent: 110, duration: 0.82, stagger: 0.12 }, 0.28);
      timeline.from("[data-featured-lede]", { autoAlpha: 0, y: 14, duration: 0.7 }, 0.52);
      timeline.from("[data-featured-point]", { autoAlpha: 0, y: 12, duration: 0.5, stagger: 0.1 }, 0.68);
      timeline.from("[data-featured-actions]", { autoAlpha: 0, y: 12, duration: 0.55 }, 0.9);

      if (window.matchMedia("(min-width: 1024px)").matches) {
        gsap.to("[data-featured-zoom]", {
          yPercent: 2,
          ease: "none",
          scrollTrigger: {
            trigger: scope,
            start: "top bottom",
            end: "bottom top",
            scrub: 0.6,
          },
        });
      }
    }, scope);

    return () => context.revert();
  }, []);

  useLayoutEffect(() => {
    if (skipSwap.current) {
      skipSwap.current = false;
      return;
    }
    const scope = root.current;
    if (!scope) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    const copy = scope.querySelector<HTMLElement>("[data-featured-copy]");
    if (!copy) return;
    const tween = gsap.fromTo(
      copy,
      { autoAlpha: 0, y: 12 },
      { autoAlpha: 1, y: 0, duration: 0.5, ease: motionTokens.ease.out, overwrite: "auto" },
    );
    return () => {
      tween.kill();
      gsap.set(copy, { autoAlpha: 1, y: 0 });
    };
  }, [index]);

  if (!active) return null;

  const { lead, accent } = splitName(active.project.name);
  const total = String(count).padStart(2, "0");
  const current = String(index + 1).padStart(2, "0");

  const step = (direction: number) => {
    setIndex((value) => (value + direction + count) % count);
  };

  return (
    <section
      className="featured-projects"
      data-screen
      data-copy={active.copy}
      data-shade={active.shade}
      id="developments"
      aria-roledescription="carousel"
      aria-label="Featured projects"
      onKeyDown={(event) => {
        if (event.key === "ArrowRight") {
          event.preventDefault();
          step(1);
        }
        if (event.key === "ArrowLeft") {
          event.preventDefault();
          step(-1);
        }
      }}
      ref={root}
    >
      <div className="featured-frame" data-featured-frame>
        <div className="featured-zoom" data-featured-zoom>
          {showcase.map((slide, slideIndex) => {
            const selected = slideIndex === index;
            return (
              <div className={`featured-shot${selected ? " is-active" : ""}`} key={slide.slug} aria-hidden={!selected}>
                <div className="depth-zoom">
                <Image
                  src={mediaUrl(slide.project.image)}
                  alt={selected ? slide.project.imageAlt : ""}
                  fill
                  unoptimized
                  priority={slideIndex === 0}
                  sizes="100vw"
                  className="featured-photo"
                  style={{ ["--photo-position" as string]: slide.position }}
                />
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <div className="featured-shade" />
      <div className="featured-copy">
        <div className="featured-panel" data-featured-copy>
        <p className="featured-kicker" data-featured-kicker>
          Featured project
        </p>
        <h2 className="featured-title" data-featured-title>
          <span className="featured-line">
            <span data-line-inner>{lead}</span>
          </span>
          <span className="featured-line">
            <span className="hero-gold featured-accent" data-line-inner>
              {accent}
            </span>
          </span>
        </h2>
        <p className="featured-lede" data-featured-lede>
          {active.project.shortDescription}
        </p>
        <ul className="featured-points">
          {active.points.map((point) => (
            <li key={point.label} data-featured-point>
              <point.icon strokeWidth={1.25} aria-hidden="true" />
              <span>{point.label}</span>
            </li>
          ))}
        </ul>
        <div className="featured-actions" data-featured-actions>
          <Link className="btn btn-gold" href={`/projects/${active.project.slug}`}>
            View {active.project.name}
            <ArrowUpRight aria-hidden="true" size={18} />
          </Link>
          <div className="featured-switch">
            <button type="button" className="featured-nav" onClick={() => step(-1)} aria-label="Previous project">
              <ChevronLeft aria-hidden="true" size={18} />
            </button>
            <button type="button" className="featured-nav" onClick={() => step(1)} aria-label="Next project">
              <ChevronRight aria-hidden="true" size={18} />
            </button>
          </div>
          <p className="featured-progress" aria-live="polite">
            <span>
              {current}
              <span className="featured-progress-sep"> / </span>
              {total}
            </span>
            <span className="featured-progress-line" aria-hidden="true" />
          </p>
        </div>
        </div>
      </div>
    </section>
  );
}

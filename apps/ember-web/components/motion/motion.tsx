"use client";

import { useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import Lenis from "lenis";

/** When the intro curtain has lifted (ms). Hero reveals sync to this. */
export const INTRO_MS = 1750;

/**
 * Cinematic motion system for Ember & Oak.
 *
 * Class: cinematic choreography (per zero-jank-scroll) → GSAP ScrollTrigger,
 * with Lenis smoothing native scroll (one engine). All continuous values are
 * written to GSAP/DOM, never React state. Everything is wrapped in
 * gsap.matchMedia: under reduced motion nothing is hidden, moved, pinned or
 * smooth-scrolled — the stills stand alone. Pinned/horizontal set-pieces run
 * only on viewports tall and wide enough to hold them.
 *
 * Each section has its own signature move so the scroll never feels uniform:
 *   hero word-rise + Ken Burns · scrubbed "ignite" fill text · drifting chapter
 *   numbers · directional clip reveals · a pinned ember-burn statement · a
 *   horizontal pinned menu gallery · slow photo parallax.
 *
 * Motion comes from the page's own content and photographs — no drawn flames
 * or particles (natural-photo-motion rule).
 */
export function Motion() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger, SplitText);
    const root = document.documentElement;

    const mm = gsap.matchMedia();

    mm.add(
      {
        canMove: "(prefers-reduced-motion: no-preference)",
        wide: "(min-width: 820px) and (min-height: 620px)",
      },
      (self) => {
        const { canMove, wide } = self.conditions as { canMove: boolean; wide: boolean };
        if (!canMove) {
          root.classList.add("intro-done");
          return;
        }

        const splits: SplitText[] = [];

        // ---------- Smooth scroll ----------
        const lenis = new Lenis({ duration: 1.1, smoothWheel: true });
        lenis.on("scroll", ScrollTrigger.update);
        const ticker = (time: number) => lenis.raf(time * 1000);
        gsap.ticker.add(ticker);
        gsap.ticker.lagSmoothing(0);

        // Lock scroll under the intro curtain, then release.
        lenis.stop();
        const release = window.setTimeout(() => {
          lenis.start();
          root.classList.add("intro-done");
        }, INTRO_MS);

        // ---------- Hero ----------
        const heroTitle = document.querySelector<HTMLElement>("[data-hero-title]");
        if (heroTitle) {
          const split = new SplitText(heroTitle, { type: "words", wordsClass: "hero-word" });
          splits.push(split);
          gsap.set(heroTitle, { autoAlpha: 1 });
          gsap.from(split.words, {
            yPercent: 118,
            autoAlpha: 0,
            duration: 1.1,
            ease: "power4.out",
            stagger: 0.085,
            delay: INTRO_MS / 1000 - 0.05,
          });
        }
        gsap.from("[data-hero-fade]", {
          autoAlpha: 0,
          y: 28,
          duration: 0.95,
          ease: "power3.out",
          stagger: 0.12,
          delay: INTRO_MS / 1000 + 0.25,
        });

        // Hero content drifts up + fades as it leaves; photo keeps sinking (Ken Burns).
        const hero = document.querySelector<HTMLElement>(".hero");
        if (hero) {
          gsap.to("[data-hero-content]", {
            yPercent: -22,
            autoAlpha: 0,
            ease: "none",
            scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true },
          });
          gsap.fromTo(
            ".hero-img",
            { scale: 1.05 },
            {
              scale: 1.2,
              ease: "none",
              scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true },
            },
          );
        }

        // ---------- Heading line reveals ----------
        gsap.utils.toArray<HTMLElement>("[data-split]").forEach((el) => {
          const split = new SplitText(el, { type: "lines", linesClass: "reveal-line" });
          splits.push(split);
          gsap.set(el, { autoAlpha: 1 });
          gsap.from(split.lines, {
            yPercent: 110,
            autoAlpha: 0,
            duration: 1,
            ease: "power4.out",
            stagger: 0.12,
            scrollTrigger: { trigger: el, start: "top 88%", once: true },
          });
        });

        // ---------- Scrubbed "ignite" fill text ----------
        // Words start dim and brighten to ember as the block scrolls through —
        // the headline literally lights up line by line.
        gsap.utils.toArray<HTMLElement>("[data-ignite]").forEach((el) => {
          const split = new SplitText(el, { type: "words,lines", wordsClass: "ignite-word" });
          splits.push(split);
          gsap.set(el, { autoAlpha: 1 });
          gsap.fromTo(
            split.words,
            { opacity: 0.16 },
            {
              opacity: 1,
              ease: "none",
              stagger: 0.5,
              scrollTrigger: {
                trigger: el,
                start: "top 82%",
                end: "top 32%",
                scrub: true,
              },
            },
          );
        });

        // ---------- Drifting chapter numbers ----------
        gsap.utils.toArray<HTMLElement>("[data-chapter]").forEach((el) => {
          gsap.fromTo(
            el,
            { yPercent: 18, autoAlpha: 0 },
            {
              yPercent: -18,
              autoAlpha: 1,
              ease: "none",
              scrollTrigger: {
                trigger: el.closest("section") ?? el,
                start: "top bottom",
                end: "bottom top",
                scrub: true,
              },
            },
          );
        });

        // ---------- Generic reveals ----------
        gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
          gsap.fromTo(
            el,
            { autoAlpha: 0, y: 30, filter: "blur(6px)" },
            {
              autoAlpha: 1,
              y: 0,
              filter: "blur(0px)",
              duration: 0.95,
              ease: "power3.out",
              scrollTrigger: { trigger: el, start: "top 88%", once: true },
            },
          );
        });
        gsap.utils.toArray<HTMLElement>("[data-reveal-group]").forEach((group) => {
          const items = gsap.utils.toArray<HTMLElement>(":scope > *", group);
          gsap.fromTo(
            items,
            { autoAlpha: 0, y: 44, filter: "blur(8px)" },
            {
              autoAlpha: 1,
              y: 0,
              filter: "blur(0px)",
              duration: 0.9,
              ease: "power3.out",
              stagger: 0.14,
              scrollTrigger: { trigger: group, start: "top 84%", once: true },
            },
          );
        });

        // ---------- Directional slide reveals ----------
        const slide = (sel: string, fromX: number) =>
          gsap.utils.toArray<HTMLElement>(sel).forEach((el) => {
            gsap.fromTo(
              el,
              { autoAlpha: 0, x: fromX },
              {
                autoAlpha: 1,
                x: 0,
                duration: 1.05,
                ease: "power3.out",
                scrollTrigger: { trigger: el, start: "top 84%", once: true },
              },
            );
          });
        slide("[data-reveal-left]", -60);
        slide("[data-reveal-right]", 60);

        // ---------- Clip-path image wipes ----------
        gsap.utils.toArray<HTMLElement>("[data-clip]").forEach((wrap) => {
          const img = wrap.querySelector("img");
          gsap.fromTo(
            wrap,
            { clipPath: "inset(0% 0% 100% 0%)" },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              duration: 1.2,
              ease: "power3.inOut",
              scrollTrigger: { trigger: wrap, start: "top 84%", once: true },
            },
          );
          if (img) {
            gsap.fromTo(
              img,
              { scale: 1.3 },
              {
                scale: 1,
                duration: 1.6,
                ease: "power3.out",
                scrollTrigger: { trigger: wrap, start: "top 84%", once: true },
              },
            );
          }
        });

        // ---------- Slow photo parallax ----------
        gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((photo) => {
          gsap.fromTo(
            photo,
            { yPercent: -7 },
            {
              yPercent: 7,
              ease: "none",
              scrollTrigger: {
                trigger: photo.parentElement ?? photo,
                start: "top bottom",
                end: "bottom top",
                scrub: true,
              },
            },
          );
        });

        // ---------- Pinned cinematic statement (wide + tall only) ----------
        if (wide) {
          gsap.utils.toArray<HTMLElement>("[data-scene]").forEach((scene) => {
            const img = scene.querySelector<HTMLElement>("[data-scene-img]");
            const text = scene.querySelector<HTMLElement>("[data-scene-text]");
            const fillInk = scene.querySelector<HTMLElement>("[data-fill-ink]");
            const tl = gsap.timeline({
              scrollTrigger: {
                trigger: scene,
                start: "top top",
                end: "+=130%",
                scrub: true,
                pin: true,
                anticipatePin: 1,
              },
            });
            if (img) tl.fromTo(img, { scale: 1.22 }, { scale: 1, ease: "none" }, 0);
            if (text)
              tl.fromTo(text, { autoAlpha: 0, y: 48 }, { autoAlpha: 1, y: 0, ease: "power2.out" }, 0.05);
            if (fillInk) {
              tl.fromTo(
                fillInk,
                { clipPath: "inset(0% 100% 0% 0%)" },
                { clipPath: "inset(0% 0% 0% 0%)", ease: "none" },
                0.1,
              );
            }
          });
        } else {
          // Narrow / short fallback: scene text just fades in, no pin.
          gsap.utils.toArray<HTMLElement>("[data-scene-text]").forEach((text) => {
            gsap.fromTo(
              text,
              { autoAlpha: 0, y: 24 },
              {
                autoAlpha: 1,
                y: 0,
                duration: 0.9,
                ease: "power3.out",
                scrollTrigger: { trigger: text, start: "top 86%", once: true },
              },
            );
          });
        }

        // ---------- Horizontal pinned menu gallery (wide only) ----------
        if (wide) {
          gsap.utils.toArray<HTMLElement>("[data-rail]").forEach((section) => {
            const track = section.querySelector<HTMLElement>("[data-rail-track]");
            if (!track) return;
            const distance = () => Math.max(0, track.scrollWidth - window.innerWidth);
            gsap.to(track, {
              x: () => -distance(),
              ease: "none",
              scrollTrigger: {
                trigger: section,
                start: "top top",
                end: () => "+=" + distance(),
                scrub: 0.4,
                pin: true,
                anticipatePin: 1,
                invalidateOnRefresh: true,
              },
            });
          });
        }

        // ---------- Scroll progress ----------
        const bar = document.querySelector<HTMLElement>("[data-progress]");
        if (bar) {
          gsap.set(bar, { scaleX: 0, transformOrigin: "left center" });
          gsap.to(bar, {
            scaleX: 1,
            ease: "none",
            scrollTrigger: { start: 0, end: "max", scrub: 0.25 },
          });
        }

        // ---------- Refresh after assets settle ----------
        const refresh = () => ScrollTrigger.refresh();
        window.addEventListener("load", refresh);
        const refreshTimer = window.setTimeout(refresh, 800);

        return () => {
          window.clearTimeout(release);
          window.clearTimeout(refreshTimer);
          window.removeEventListener("load", refresh);
          gsap.ticker.remove(ticker);
          lenis.destroy();
          splits.forEach((s) => s.revert());
          root.classList.remove("intro-done");
        };
      },
    );

    return () => mm.revert();
  }, []);

  return null;
}

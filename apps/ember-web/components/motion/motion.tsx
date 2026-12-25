"use client";

import { useEffect, useLayoutEffect } from "react";
import { usePathname } from "next/navigation";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import Lenis from "lenis";

/** When the intro curtain has lifted (ms). Hero reveals sync to this. */
export const INTRO_MS = 1750;

/**
 * Run the GSAP/SplitText teardown synchronously during React's commit (not
 * after paint), so SplitText restores each heading's original text nodes
 * *before* a client navigation deletes that page's DOM. `<Motion/>` sits ahead
 * of `<main>` in the layout, so its mutation-phase cleanup fires first and
 * React's reconciliation never tries to removeChild a node SplitText reparented.
 */
const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

/** Scroll given to each sequence scene, in viewport heights. */
const SCENE_SCROLL = 0.9;
/** Share of a scene's scroll spent wiping it in; the rest is a hold. */
const WIPE = 0.5;
/** Extra hold on the last scene, so its "Explore more" CTA can be read and clicked. */
const END_HOLD = 0.4;

/**
 * The home "fire sequence" (scenes 01 → 06).
 *
 * Wide + tall: the section pins and one scrubbed timeline plays the scenes in
 * order. Scene i owns [i, i+1) of the timeline, so the pinned scroll length is
 * derived from the number of scenes rendered, not a hand-tuned track height.
 * Each new scene rises in as a mask whose content rises more slowly (a
 * transform-only wipe), the scene beneath is pushed back and dimmed, the HUD
 * reel rolls to the next number and the line burns in. Transforms and opacity
 * only, apart from the small text clip-path — nothing per-frame touches React.
 *
 * Narrow or short: the scenes stay stacked in normal flow; each photo settles
 * and its line burns in as it passes. Returns the section when it was pinned,
 * so the caller can drop the `.is-sequenced` layout class on cleanup.
 */
function setupSequence(section: HTMLElement, wide: boolean): HTMLElement | null {
  const scenes = gsap.utils.toArray<HTMLElement>("[data-seq-scene]", section);
  const count = scenes.length;
  if (!count) return null;

  const parts = scenes.map((scene) => ({
    scene,
    inner: scene.querySelector<HTMLElement>("[data-seq-inner]"),
    img: scene.querySelector<HTMLElement>("[data-seq-img]"),
    shade: scene.querySelector<HTMLElement>("[data-seq-shade]"),
    copy: scene.querySelector<HTMLElement>("[data-seq-copy]"),
    ink: scene.querySelector<HTMLElement>("[data-seq-ink]"),
  }));
  const hidden = { clipPath: "inset(0% 100% 0% 0%)" };
  const burnt = { clipPath: "inset(0% 0% 0% 0%)" };

  if (!wide) {
    parts.forEach(({ scene, img, copy, ink }) => {
      if (img) {
        gsap.fromTo(
          img,
          { scale: 1.12 },
          {
            scale: 1,
            ease: "none",
            scrollTrigger: { trigger: scene, start: "top bottom", end: "bottom top", scrub: true },
          },
        );
      }
      if (copy) {
        gsap.fromTo(
          copy,
          { autoAlpha: 0, y: 28 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.9,
            ease: "power3.out",
            scrollTrigger: { trigger: copy, start: "top 86%", once: true },
          },
        );
      }
      if (ink) {
        gsap.fromTo(ink, hidden, {
          ...burnt,
          ease: "none",
          scrollTrigger: { trigger: scene, start: "top 80%", end: "top 15%", scrub: true },
        });
      }
    });
    return null;
  }

  // Switch to the stacked, one-screen layout before any trigger measures it.
  section.classList.add("is-sequenced");

  // Off-screen scenes are clipped, so lazy images would wait until revealed.
  // Ask for them while the section is still a screen or so away.
  const imgs = Array.from(section.querySelectorAll<HTMLImageElement>("img"));
  ScrollTrigger.create({
    trigger: section,
    start: () => `top bottom+=${window.innerHeight * 1.5}`,
    once: true,
    onEnter: () => imgs.forEach((img) => (img.loading = "eager")),
  });

  const reel = section.querySelector<HTMLElement>("[data-seq-reel]");
  const bars = gsap.utils.toArray<HTMLElement>("[data-seq-bar]", section);
  const labels = gsap.utils.toArray<HTMLElement>(".seq-bar-label", section);
  const cta = section.querySelector<HTMLElement>("[data-seq-cta]");
  const reelAt = (i: number) => ({ yPercent: (-100 * i) / count });
  const later = { immediateRender: false };

  const tl = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: {
      trigger: section,
      start: "top top",
      end: () => `+=${window.innerHeight * SCENE_SCROLL * (count + END_HOLD)}`,
      scrub: 0.6,
      pin: true,
      anticipatePin: 1,
    },
  });

  parts.forEach((p, i) => {
    const t = i;
    const prev = parts[i - 1];

    if (prev) {
      // Incoming: the mask rises from below; its content rises more slowly.
      tl.fromTo(p.scene, { yPercent: 100 }, { yPercent: 0, duration: WIPE, ease: "power2.inOut" }, t);
      if (p.inner) {
        tl.fromTo(p.inner, { yPercent: -70 }, { yPercent: 0, duration: WIPE, ease: "power2.inOut" }, t);
      }
      // Outgoing: pushed back and dimmed, its words lift away first.
      if (prev.img) {
        tl.fromTo(
          prev.img,
          { scale: 1, yPercent: 0 },
          { scale: 1.08, yPercent: -8, duration: WIPE, ease: "power2.in", ...later },
          t,
        );
      }
      if (prev.shade) {
        tl.fromTo(prev.shade, { opacity: 0 }, { opacity: 0.75, duration: WIPE, ease: "power1.in" }, t);
      }
      if (prev.copy) {
        tl.fromTo(
          prev.copy,
          { autoAlpha: 1, y: 0 },
          { autoAlpha: 0, y: -60, duration: 0.24, ease: "power2.in", ...later },
          t,
        );
      }
      if (reel) {
        tl.fromTo(reel, reelAt(i - 1), { ...reelAt(i), duration: 0.42, ease: "power3.inOut", ...later }, t + 0.04);
      }
      const prevLabel = labels[i - 1];
      if (prevLabel) tl.fromTo(prevLabel, { opacity: 1 }, { opacity: 0.45, duration: 0.15, ...later }, t);
    }

    // The scene's own life: the photo settles, the line arrives and burns in.
    if (p.img) tl.fromTo(p.img, { scale: prev ? 1.3 : 1.16 }, { scale: 1, duration: 1, ease: "power1.out" }, t);
    if (p.copy) {
      tl.fromTo(
        p.copy,
        { autoAlpha: 0, y: prev ? 70 : 48 },
        { autoAlpha: 1, y: 0, duration: 0.3, ease: "power2.out" },
        prev ? t + 0.22 : t,
      );
    }
    if (p.ink) tl.fromTo(p.ink, hidden, { ...burnt, duration: 0.45 }, prev ? t + 0.42 : t + 0.1);
    const bar = bars[i];
    const label = labels[i];
    if (bar) tl.fromTo(bar, { scaleX: 0 }, { scaleX: 1, duration: 1 }, t);
    if (label) tl.fromTo(label, { opacity: 0.45 }, { opacity: 1, duration: 0.15 }, t);
  });

  // The last scene's CTA rises in once its line has burned, then the scene
  // holds for END_HOLD before the pin releases.
  if (cta) {
    tl.fromTo(cta, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.22, ease: "power2.out" }, count - 0.3);
  }
  tl.to({}, { duration: END_HOLD }, count);

  return section;
}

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
 *   hero word-rise + Ken Burns (a lens-opening hero off the home page) ·
 *   scrubbed "ignite" fill text · drifting numbers · directional clip reveals ·
 *   a pinned six-scene fire sequence (01 → 06) · a horizontal pinned menu
 *   gallery · slow photo parallax.
 *
 * Motion comes from the page's own content and photographs — no drawn flames
 * or particles (natural-photo-motion rule).
 */
export function Motion() {
  const pathname = usePathname();
  useIsoLayoutEffect(() => {
    gsap.registerPlugin(ScrollTrigger, SplitText);
    const root = document.documentElement;
    const isHome = pathname === "/";
    // Home's hero waits for the intro curtain; other pages open straight away.
    const heroDelay = isHome ? INTRO_MS / 1000 : 0.45;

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

        // Lock scroll under the intro curtain, then release — home only, so a
        // client navigation never re-locks scrolling or replays the curtain.
        let release = 0;
        if (isHome) {
          lenis.stop();
          release = window.setTimeout(() => {
            lenis.start();
            root.classList.add("intro-done");
          }, INTRO_MS);
        } else {
          root.classList.add("intro-done");
        }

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
            delay: heroDelay - 0.05,
          });
        }
        if (document.querySelector("[data-hero-fade]")) {
          gsap.from("[data-hero-fade]", {
            autoAlpha: 0,
            y: 28,
            duration: 0.95,
            ease: "power3.out",
            stagger: 0.12,
            delay: heroDelay + 0.25,
          });
        }

        // Hero content drifts up + fades as it leaves; photo keeps sinking (Ken Burns).
        const hero = document.querySelector<HTMLElement>(".hero");
        if (hero) {
          // Away from home there is no curtain: the hero photo opens like a lens
          // instead (start state is pre-set in CSS, so there is no flash).
          const media = hero.querySelector<HTMLElement>(".hero-media");
          if (!isHome && media) {
            gsap.fromTo(
              media,
              { clipPath: "inset(9% 7% 9% 7% round 28px)" },
              { clipPath: "inset(0% 0% 0% 0% round 0px)", duration: 1.6, ease: "power3.inOut", delay: 0.05 },
            );
          }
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

        // ---------- Drifting numbers ----------
        gsap.utils.toArray<HTMLElement>("[data-drift]").forEach((el) => {
          gsap.fromTo(
            el,
            { yPercent: 30 },
            {
              yPercent: -30,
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

        // ---------- Fire sequence: scenes 01 → 06 ----------
        const sequenced: HTMLElement[] = [];
        gsap.utils.toArray<HTMLElement>("[data-seq]").forEach((section) => {
          const sequence = setupSequence(section, wide);
          if (sequence) sequenced.push(sequence);
        });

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
          sequenced.forEach((section) => section.classList.remove("is-sequenced"));
          root.classList.remove("intro-done");
        };
      },
    );

    return () => mm.revert();
  }, [pathname]);

  return null;
}

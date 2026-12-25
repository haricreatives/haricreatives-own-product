"use client";

import { useLayoutEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { gsap } from "gsap";

/**
 * A physically curling book page.
 *
 * The leaf is a row of flat vertical strips (a quad mesh). Each strip is placed
 * every frame by forward kinematics along the fold: strip i sits at the far
 * edge of strip i-1 and is rotated to its own angle, so the strips stay joined
 * into one continuous, unstretched sheet that bends.
 *
 * The real-world laws this follows, and which piece below serves each one, are
 * written up in docs/menu-page-turn.md. In short: the hinge never leaves the
 * spine; the page lifts toward the reader; the outer edge leads the lift and
 * floats down last; the underside is the next page, correctly mirrored; light
 * and shadow follow the sheet's real angle and position; and at rest (the
 * first and last frame) the leaf looks exactly like the page it stands in for,
 * gutter shading included, so nothing pops when it appears or is removed.
 *
 * Transforms, opacity and small gradient writes only; one GSAP timeline;
 * fully cleaned up.
 *
 * `front` is the page seen at rest on this half; `back` is the page revealed on
 * the underside. Every strip holds a full copy masked to its own column, so the
 * page reconstructs seamlessly across the curve. React renders each page once
 * (in the first strip) and the other strips get plain DOM clones, which keeps
 * the click that starts a turn light.
 */
const N = 14;
const DURATION = 1.5; // seconds for one full turn
// Inner strips are drawn 1px wider than their slot and overlap the next one,
// so anti-aliased strip edges never open hairline seams in the sheet. The
// outer strip has no overlap, so the sheet never overhangs the page edge.
const OVERLAP = 1;
// The outer edge starts lifting before the spine side (a hand lifts the edge)…
const LIFT_LAG = 0.34;
// …and lands after it (the free edge floats down on the air beneath it).
const LAND_LAG = 0.24;
const SHADE = 0.55; // darkest a strip gets when it faces sideways (sin φ = 1)
const GLOSS = 0.3; // light caught by the bend, per radian of curvature
const GLOSS_MAX = 0.14;
const UNDER = 0.5; // shadow the lifted sheet casts on the page it reveals
const OVER = 0.62; // shadow it casts on the page it is about to cover

// Each strip turns on its own smoothstep: it leaves rest with zero speed but
// real acceleration (a hand takes hold at once, so the edge is visibly lifting
// within about 200ms), and arrives with zero speed (a soft landing). Time itself
// runs linearly: the hand-then-gravity rhythm (slow lift, faster fall past
// vertical, long float down of the free edge) comes from the strip windows
// above, so no global easing is stacked on top. Stacking one flattened the
// start into ~0.5s of nothing after the click.
const smooth = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
const DEG = 180 / Math.PI;

export type PageKind = "left" | "right";

export function CurlLeaf({
  dir,
  front,
  back,
  sheets = 1,
  onComplete,
}: {
  dir: "next" | "prev";
  front: ReactNode;
  back: ReactNode;
  /** How many sheets turn together. A tab jump turns a bundle: stiffer, thicker. */
  sheets?: number;
  onComplete: () => void;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const segRefs = useRef<(HTMLDivElement | null)[]>([]);
  const pageRefs = useRef<(HTMLDivElement | null)[]>([]);
  const shadeRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const hingeRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const edgeRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const underRef = useRef<HTMLSpanElement>(null);
  const overRef = useRef<HTMLSpanElement>(null);
  const doneRef = useRef(onComplete);
  doneRef.current = onComplete;

  const isNext = dir === "next";
  const bundle = Math.max(1, Math.round(sheets));
  // A forward turn lifts a right-hand page and shows a left-hand page beneath;
  // a back turn is the mirror image.
  const frontKind: PageKind = isNext ? "right" : "left";
  const backKind: PageKind = isNext ? "left" : "right";

  useLayoutEffect(() => {
    const root = rootRef.current;
    const segs = segRefs.current.filter((s): s is HTMLDivElement => Boolean(s));
    if (!root || segs.length !== N) {
      doneRef.current();
      return;
    }

    // Copy both pages into the remaining strips.
    const clones: Element[] = [];
    for (let slot = 2; slot < N * 2; slot++) {
      const source = pageRefs.current[slot % 2];
      const page = pageRefs.current[slot];
      const content = source?.firstElementChild;
      if (!content || !page) continue;
      const copy = content.cloneNode(true) as Element;
      page.prepend(copy);
      clones.push(copy);
    }

    // One page width, exactly: the leaf's copies of the pages are laid out at
    // this width, so it must match the real pages to the sub-pixel (a rounded
    // width shifts their content by up to half a pixel).
    const L = parseFloat(getComputedStyle(root).width) || root.offsetWidth;
    root.style.setProperty("--leaf-w", `${L}px`);
    // Strip boundaries, counted from the spine, on whole pixels: at rest every
    // strip and its content then sit on the same pixel grid as the resting
    // page, so text and photos are rasterised identically (no shimmer when
    // the leaf appears or is removed). Only the outermost boundary is the
    // exact page edge.
    const edges = Array.from({ length: N + 1 }, (_, k) => (k === N ? L : Math.round((k * L) / N)));
    const widths = edges.slice(1).map((e, i) => e - edges[i]!);
    for (let i = 0; i < N; i++) {
      const ov = i === N - 1 ? 0 : OVERLAP;
      segs[i]!.style.width = `${widths[i]! + ov}px`;
      // the page column this strip shows, as an offset from that page's left
      // edge: a right-hand page starts at the spine, a left-hand page ends there
      const colLeft = (kind: PageKind) => (kind === "right" ? edges[i]! : L - edges[i + 1]!);
      // An overlapping strip is 1px wider than its column. A back-turn strip
      // grows to its left (its front content shifts 1px), and a forward strip's
      // mirrored back face is centred 0.5px further out (back shifts 1px).
      const front = pageRefs.current[i * 2];
      const back = pageRefs.current[i * 2 + 1];
      if (front) front.style.transform = `translateX(${-colLeft(frontKind) + (isNext ? 0 : ov)}px)`;
      if (back) back.style.transform = `translateX(${-colLeft(backKind) + (isNext ? ov : 0)}px)`;
    }

    // Only the strips nearest the spine reach the gutter shading; the rest drop
    // theirs, so easing it never repaints the whole page.
    const hingeWidth = hingeRefs.current[0]?.offsetWidth ?? 0;
    const hinges = hingeRefs.current.filter((el, slot): el is HTMLSpanElement => {
      if (!el) return false;
      const reaches = edges[Math.floor(slot / 2)]! < hingeWidth;
      el.style.display = reaches ? "" : "none";
      return reaches;
    });

    // Spine is the inner edge: left edge for a forward turn, right edge for back.
    const spineX = isNext ? 0 : L;
    const outward = isNext ? 1 : -1; // direction the sheet runs at rest
    // rotateY(θ) sends a strip's far edge to z = -w·sinθ; the page must lift
    // TOWARD the reader (+z), so a forward turn uses −φ and a back turn +φ.
    const rotSign = isNext ? -1 : 1;

    // A bundle of sheets is stiffer: its bend spreads less along the page.
    const stiff = 1 / (1 + 0.45 * (bundle - 1));
    const spans = Array.from({ length: N }, (_, i) => {
      const fromOuter = 1 - i / (N - 1); // 0 at the outer edge, 1 at the spine
      return [LIFT_LAG * stiff * fromOuter, 1 - LAND_LAG * stiff * fromOuter] as const;
    });

    const phis = new Array<number>(N).fill(0);
    const shadeDir = isNext ? "90deg" : "270deg"; // spine-side edge → outer edge
    const a = (v: number) => v.toFixed(3);

    const apply = (p: number) => {
      for (let i = 0; i < N; i++) {
        const [s0, s1] = spans[i]!;
        phis[i] = Math.PI * smooth((p - s0) / (s1 - s0)); // 0 flat → π turned
      }

      let x = spineX; // running hinge (spine-side edge of strip i)
      let z = 0;
      let zMax = 0;
      for (let i = 0; i < N; i++) {
        const phi = phis[i]!;
        const w = widths[i]!;
        const ov = i === N - 1 ? 0 : OVERLAP;
        // the strip's origin sits on its hinge: left edge going forward, right
        // edge going back (a back-turn strip starts one strip + overlap left)
        const left = isNext ? x : x - w - ov;
        segs[i]!.style.transform = `translate3d(${left}px, 0px, ${z}px) rotateY(${rotSign * phi * DEG}deg)`;
        // advance to this strip's true far edge so the next one stays joined
        x += outward * w * Math.cos(phi);
        z += w * Math.sin(phi);
        zMax = Math.max(zMax, z);

        // Light: each edge takes the average angle of the two strips meeting
        // there (smooth shading, no facets), plus a soft highlight where the
        // sheet bends hardest, since the crest of a curl catches the light.
        // At the spine the bend is measured against whichever half the page
        // lies on, so a page at rest (flat on either side) has no highlight.
        const prev = phis[Math.max(0, i - 1)]!;
        const next = phis[Math.min(N - 1, i + 1)]!;
        const nearBend = i === 0 ? 0.5 * Math.min(phi, Math.PI - phi) : Math.abs(phi - prev);
        const farBend = i === N - 1 ? 0 : Math.abs(next - phi);
        const shade = shadeRefs.current[i];
        if (shade) {
          const gNear = Math.min(GLOSS_MAX, GLOSS * nearBend);
          const gFar = Math.min(GLOSS_MAX, GLOSS * farBend);
          const dNear = SHADE * Math.sin((prev + phi) / 2);
          const dFar = SHADE * Math.sin((phi + next) / 2);
          shade.style.background =
            `linear-gradient(${shadeDir}, rgb(255 238 214 / ${a(gNear)}), rgb(255 238 214 / ${a(gFar)})), ` +
            `linear-gradient(${shadeDir}, rgb(0 0 0 / ${a(dNear)}), rgb(0 0 0 / ${a(dFar)}))`;
        }
      }

      // The gutter shading painted on the leaf belongs to a page lying in the
      // binding; it eases off while the spine side stands up and returns as the
      // page settles on the other half (where it matches the real gutter).
      const hinge = a(0.45 + 0.55 * Math.abs(Math.cos(phis[0]!)));
      hinges.forEach((el) => {
        el.style.opacity = hinge;
      });

      // Paper has thickness: the outer edge shows as a thin lit line once the
      // sheet stands up, and is gone again when it lies flat.
      const edge = a(Math.sin(phis[N - 1]!));
      edgeRefs.current.forEach((el) => {
        if (el) el.style.opacity = edge;
      });

      // Shadows follow the sheet, not the clock. θ is the angle of the chord
      // from the spine to the outer edge (0 = flat on this half, π = flat on
      // the other). The lifted sheet shades the page it reveals while it is
      // over that page, then shades the page it is about to cover as it swings
      // across; each reaches a little past the sheet's edge, softer the higher
      // the sheet is. Both are zero, or hidden under the sheet, at rest.
      const s = (x - spineX) * outward; // outer edge: signed distance from spine
      const theta = Math.atan2(z, s);
      const lift = clamp01(zMax / (L * 0.5));
      const under = underRef.current;
      if (under) {
        const reach = clamp01(Math.max(0, s) / L + 0.08 + 0.18 * lift);
        under.style.transform = `scaleX(${a(reach)})`;
        under.style.opacity = a(UNDER * clamp01(lift * 2.2) * (1 - smooth((theta - 0.55 * Math.PI) / (0.35 * Math.PI))));
      }
      const over = overRef.current;
      if (over) {
        const reach = clamp01(Math.max(0, -s) / L + 0.08 + 0.3 * lift);
        over.style.transform = `scaleX(${a(reach)})`;
        over.style.opacity = a(OVER * smooth((theta - 0.35 * Math.PI) / (0.5 * Math.PI)));
      }
    };

    const state = { p: 0 };
    apply(0);
    const tl = gsap.timeline({ paused: true, onComplete: () => doneRef.current() });
    tl.to(state, { p: 1, duration: DURATION, ease: "none", onUpdate: () => apply(state.p) });
    // Mounting the leaf takes real time. Start the clock only once its first
    // frame has been shown, or the turn would open partway through the lift.
    let raf = requestAnimationFrame(() => {
      raf = requestAnimationFrame(() => tl.play());
    });

    return () => {
      cancelAnimationFrame(raf);
      tl.kill();
      clones.forEach((el) => el.remove());
    };
  }, [isNext, bundle, frontKind, backKind]);

  // size and column offset are written in the layout effect (they need the
  // measured page width); until then each copy is simply page-sized
  const pageStyle: CSSProperties = { width: "var(--leaf-w, 100%)", height: "100%" };

  const build = (i: number) => {
    const outer = i === N - 1;
    const hinge = (slot: number) => (
      <span
        className="cl-hinge"
        ref={(el) => {
          hingeRefs.current[slot] = el;
        }}
      />
    );
    const edge = (face: "front" | "back") =>
      outer ? (
        <span
          className={`cl-edge cl-edge--${face}`}
          style={{ ["--edge-w" as string]: `${Math.min(4, 1.25 + 0.75 * (bundle - 1))}px` }}
          ref={(el) => {
            edgeRefs.current[face === "front" ? 0 : 1] = el;
          }}
        />
      ) : null;
    return (
      <div
        key={i}
        className={`cl-seg cl-seg--${dir}${outer ? " cl-seg--outer" : ""}`}
        ref={(el) => {
          segRefs.current[i] = el;
        }}
      >
        <div className="cl-face cl-front">
          <div
            className={`cl-page cl-page--${frontKind}`}
            style={pageStyle}
            ref={(el) => {
              pageRefs.current[i * 2] = el;
            }}
          >
            {i === 0 ? front : null}
            {hinge(i * 2)}
          </div>
          {edge("front")}
        </div>
        <div className="cl-face cl-back">
          <div
            className={`cl-page cl-page--${backKind}`}
            style={pageStyle}
            ref={(el) => {
              pageRefs.current[i * 2 + 1] = el;
            }}
          >
            {i === 0 ? back : null}
            {hinge(i * 2 + 1)}
          </div>
          {edge("back")}
        </div>
        <span
          className="cl-shade"
          aria-hidden="true"
          ref={(el) => {
            shadeRefs.current[i] = el;
          }}
        />
      </div>
    );
  };

  return (
    <div className={`curl-leaf curl-${dir}`} ref={rootRef} aria-hidden="true">
      {/* geometry-driven shadows on the two base pages, beneath the sheet */}
      <span className={`cl-sh cl-sh--under cl-sh--${isNext ? "spine-left" : "spine-right"}`} ref={underRef} />
      <span className={`cl-sh cl-sh--over cl-sh--${isNext ? "spine-right" : "spine-left"}`} ref={overRef} />
      {Array.from({ length: N }, (_, i) => build(i))}
    </div>
  );
}

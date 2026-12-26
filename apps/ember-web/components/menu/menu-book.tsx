"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type TouchEvent as ReactTouchEvent } from "react";
import Image from "next/image";
import {
  ArrowLeft,
  ArrowRight,
  CakeSlice,
  Expand,
  Flame,
  Leaf,
  Utensils,
  Wheat,
  X,
  type LucideIcon,
} from "lucide-react";
import { gsap } from "gsap";
import { menuCourses, type MenuCourse } from "@/data/ember";
import { CurlLeaf } from "./curl-leaf";
import { BASE_PATH } from "../../zone";

// next/image does not add the zone basePath to its optimizer url param, and the
// public folder is served under basePath, so photos are prefixed here.
const asset = (path: string) => `${BASE_PATH}${path}`;

const COURSES = menuCourses;
const TOTAL = COURSES.length;
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII"];

const COURSE_ICON: Record<string, LucideIcon> = {
  begin: Utensils,
  fire: Flame,
  board: Leaf,
  sides: Wheat,
  finish: CakeSlice,
};

const uniq = (arr: string[]) => Array.from(new Set(arr));

/** Where the slow zoom (Ken Burns) on a photo starts; matches @keyframes kenburns. */
const PHOTO_START = "scale(1.1)";

type Flip = {
  dir: "next" | "prev";
  from: number;
  to: number;
  /** dish shown on the right page when the turn began (the leaf must match it) */
  item: number;
  /** that photo's exact zoom when the turn began, as a CSS transform */
  photo: string;
};

/* ----------------------------------------------------- chapter thumb-tabs -- */

function ChapterTabs({
  activeId,
  interactive,
  onNav,
}: {
  activeId: string;
  interactive: boolean;
  onNav: (i: number) => void;
}) {
  const bar = useRef<HTMLElement>(null);

  // On phones the tabs are a strip wider than the screen: keep the open one in view.
  useEffect(() => {
    const strip = bar.current;
    const tab = strip?.querySelector<HTMLElement>(".is-active");
    if (!strip || !tab || strip.scrollWidth <= strip.clientWidth) return;
    strip.scrollTo({
      left: tab.offsetLeft - strip.offsetLeft - (strip.clientWidth - tab.offsetWidth) / 2,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
  }, [activeId]);

  return (
    <nav className="book-tabs" aria-label="Menu chapters" ref={bar}>
      {COURSES.map((c, i) => {
        const Icon = COURSE_ICON[c.id] ?? Flame;
        const active = c.id === activeId;
        return (
          <button
            key={c.id}
            type="button"
            className={`book-tab${active ? " is-active" : ""}`}
            aria-current={active ? "true" : undefined}
            tabIndex={interactive ? 0 : -1}
            onClick={interactive ? () => onNav(i) : undefined}
          >
            <span className="book-tab-ico">
              <Icon size={16} aria-hidden />
            </span>
            <span className="book-tab-label">{c.label}</span>
          </button>
        );
      })}
    </nav>
  );
}

/* --------------------------------------------------------------- left page -- */

function LeftPage({
  course,
  index,
  interactive,
  onHoverDish,
}: {
  course: MenuCourse;
  index: number;
  interactive: boolean;
  onHoverDish?: (idx: number) => void;
}) {
  return (
    <div className="page-left">
      <div className="page-paper" aria-hidden="true" />
      <div className="course-content">
        <header className="course-head">
          <p className="course-eyebrow">
            <span className="course-chapter">Chapter {ROMAN[index] ?? index + 1}</span>
            <span className="course-kicker">{course.kicker}</span>
          </p>
          <h2 className="course-title">{course.title}</h2>
          <p className="course-blurb">{course.blurb}</p>
          <span className="course-divider" aria-hidden="true" />
        </header>
        <ul className="course-dishes">
          {course.items.map((item, idx) => (
            <li
              key={item.name}
              className="cdish"
              tabIndex={interactive ? 0 : -1}
              onMouseEnter={interactive ? () => onHoverDish?.(idx) : undefined}
              onFocus={interactive ? () => onHoverDish?.(idx) : undefined}
            >
              <span className="cdish-thumb">
                <Image
                  src={asset(item.image ?? course.photo)}
                  alt=""
                  fill
                  sizes="64px"
                  className="cdish-thumb-img"
                />
              </span>
              <div className="cdish-info">
                <h3>{item.name}</h3>
                <p>{item.note}</p>
              </div>
              <span className="cdish-dots" aria-hidden="true" />
              <span className="cdish-price">{item.price}</span>
            </li>
          ))}
        </ul>
        <p className="page-foot" aria-hidden="true">
          Ember &amp; Oak · a fire menu
        </p>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------- right page -- */

function RightPage({
  course,
  activeIdx,
  spreadNumber,
  onZoom,
  still,
}: {
  course: MenuCourse;
  activeIdx: number;
  spreadNumber: number;
  onZoom?: () => void;
  /** Hold the photo at this transform. For the turning leaf: a printed photo
      does not zoom while its page is in the air, and one still photo per strip
      is far cheaper than a live animation in each. */
  still?: string;
}) {
  const images = useMemo(
    () => uniq([course.photo, ...course.items.flatMap((i) => (i.image ? [i.image] : []))]),
    [course],
  );
  const active = course.items[activeIdx] ?? course.items[0]!;
  const shown = active.image ?? course.photo;

  return (
    <div className="page-right">
      <div className="hero-photo">
        {(still ? [shown] : images).map((src) => (
          <div
            key={src}
            className={`hero-layer${shown === src ? " is-on" : ""}`}
            style={still ? { animation: "none", transform: still } : undefined}
          >
            <Image src={asset(src)} alt="" fill sizes="50vw" className="hero-pic" priority={src === course.photo} />
          </div>
        ))}
        <div className="hero-grad" aria-hidden="true" />
      </div>

      {onZoom ? (
        <button type="button" className="hero-view" onClick={onZoom} aria-label={`View ${active.name} full screen`}>
          <Expand size={22} aria-hidden />
        </button>
      ) : null}

      <div className="hero-caption">
        <p className="hero-feature">Featured plate</p>
        <h3>{active.name}</h3>
        <p className="hero-note">{active.note}</p>
      </div>

      <div className="hero-progress" aria-hidden="true">
        <span className="hp-num">
          {String(spreadNumber).padStart(2, "0")} <span className="hp-sep">/</span>{" "}
          {String(TOTAL).padStart(2, "0")}
        </span>
        <span className="hp-bars">
          {COURSES.map((c, i) => (
            <span key={c.id} className={`hp-bar${i === spreadNumber - 1 ? " on" : ""}`} />
          ))}
        </span>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------- book -- */

export function MenuBook() {
  const [index, setIndex] = useState(0);
  const [flip, setFlip] = useState<Flip | null>(null);
  const [activeItem, setActiveItem] = useState(0);
  const [zoom, setZoom] = useState(false);

  const staticRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const coverRef = useRef<HTMLDivElement>(null);
  const wideRef = useRef(false);
  const reduceRef = useRef(false);
  const skipListRevealRef = useRef(false);
  // Live mirrors of state for event handlers, plus the turn asked for while a
  // page is still in the air (a reader can reach for the next page early).
  const indexRef = useRef(index);
  const activeItemRef = useRef(activeItem);
  const flipRef = useRef<Flip | null>(null);
  const pendingRef = useRef<number | null>(null);
  indexRef.current = index;
  activeItemRef.current = activeItem;
  flipRef.current = flip;

  const flipping = flip !== null;
  // The chapter the book is heading to: the controls answer to this at once.
  const target = flip ? flip.to : index;

  useEffect(() => {
    const wide = window.matchMedia("(min-width: 900px) and (min-height: 560px)");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      reduceRef.current = reduce.matches;
      wideRef.current = wide.matches && !reduce.matches;
    };
    sync();
    wide.addEventListener("change", sync);
    reduce.addEventListener("change", sync);
    return () => {
      wide.removeEventListener("change", sync);
      reduce.removeEventListener("change", sync);
    };
  }, []);

  const go = useCallback((to: number) => {
    if (to < 0 || to >= TOTAL) return;
    const inAir = flipRef.current;
    if (inAir) {
      // One page turns at a time: remember only the latest wish and turn to it
      // as soon as this page lands.
      pendingRef.current = to === inAir.to ? null : to;
      return;
    }
    const from = indexRef.current;
    if (to === from) return;
    const item = activeItemRef.current;
    setActiveItem(0);
    if (!wideRef.current) {
      setIndex(to);
      return;
    }
    const photo = staticRef.current?.querySelector(".book-page--right .hero-layer.is-on");
    setFlip({
      dir: to > from ? "next" : "prev",
      from,
      to,
      item,
      photo: photo ? getComputedStyle(photo).transform : PHOTO_START,
    });
  }, []);

  // Step from wherever the book is heading, including a turn already queued.
  const heading = () => pendingRef.current ?? flipRef.current?.to ?? indexRef.current;
  const next = useCallback(() => go(heading() + 1), [go]);
  const prev = useCallback(() => go(heading() - 1), [go]);

  // The arrows under a folded book are at the end of the page, so the next one
  // is shown from its top.
  const turnFromArrow = (turn: () => void) => {
    turn();
    const frame = frameRef.current;
    if (wideRef.current || !frame || frame.getBoundingClientRect().top > 60) return;
    frame.scrollIntoView({ block: "start", behavior: reduceRef.current ? "auto" : "smooth" });
  };

  // A thumb across the page turns it. A touch that starts at the very edge of
  // the screen is the phone's own "go back".
  const swipeRef = useRef<{ x: number; y: number } | null>(null);
  const onTouchStart = (e: ReactTouchEvent) => {
    const t = e.touches[0]!;
    const edge = t.clientX < 24 || t.clientX > window.innerWidth - 24;
    swipeRef.current = e.touches.length === 1 && !edge ? { x: t.clientX, y: t.clientY } : null;
  };
  const onTouchEnd = (e: ReactTouchEvent) => {
    const from = swipeRef.current;
    const t = e.changedTouches[0];
    swipeRef.current = null;
    if (!from || !t) return;
    const dx = t.clientX - from.x;
    if (Math.abs(dx) < 48 || Math.abs(dx) < 1.5 * Math.abs(t.clientY - from.y)) return;
    if (dx < 0) next();
    else prev();
  };

  const current = COURSES[index]!;
  const itemCount = current.items.length;
  const lbPrev = useCallback(() => setActiveItem((i) => (i - 1 + itemCount) % itemCount), [itemCount]);
  const lbNext = useCallback(() => setActiveItem((i) => (i + 1) % itemCount), [itemCount]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (zoom && e.key === "Escape") return setZoom(false);
      // A TV remote moves the highlight with these same keys, so there only the
      // buttons turn the page.
      if (document.documentElement.classList.contains("tv")) return;
      if (zoom) {
        if (e.key === "ArrowRight") lbNext();
        else if (e.key === "ArrowLeft") lbPrev();
        return;
      }
      if (e.key === "ArrowRight") next();
      else if (e.key === "ArrowLeft") prev();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, prev, zoom, lbNext, lbPrev]);

  // Lock page scroll while the lightbox is open.
  useEffect(() => {
    if (!zoom) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [zoom]);

  // Commit a finished page-turn (the CurlLeaf drives the animation).
  const commitFlip = useCallback(() => {
    const f = flipRef.current;
    if (!f) return;
    skipListRevealRef.current = true;
    setIndex(f.to);
    setFlip(null);
  }, []);

  // After a page lands, turn to whatever the reader asked for meanwhile.
  useEffect(() => {
    if (flip) return;
    const queued = pendingRef.current;
    pendingRef.current = null;
    if (queued !== null) go(queued);
  }, [flip, go]);

  // Cursor parallax: the whole book tilts toward the pointer for depth.
  useEffect(() => {
    const frame = frameRef.current;
    const cover = coverRef.current;
    if (!frame || !cover) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (window.matchMedia("(hover: none)").matches) return;
    const rx = gsap.quickTo(cover, "rotationX", { duration: 0.7, ease: "power3.out" });
    const ry = gsap.quickTo(cover, "rotationY", { duration: 0.7, ease: "power3.out" });
    const onMove = (e: MouseEvent) => {
      const r = frame.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      ry(px * 5);
      rx(-py * 3.5);
    };
    const onLeave = () => {
      rx(0);
      ry(0);
    };
    frame.addEventListener("mousemove", onMove);
    frame.addEventListener("mouseleave", onLeave);
    return () => {
      frame.removeEventListener("mousemove", onMove);
      frame.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  // Reveal the committed spread cinematically. After a page-turn the new spread
  // has already been uncovered by the turning leaf, so nothing replays there
  // (replaying it made the photo snap into a box and regrow).
  useLayoutEffect(() => {
    if (reduceRef.current) return;
    const el = staticRef.current;
    if (!el) return;
    const afterTurn = skipListRevealRef.current;
    skipListRevealRef.current = false;
    if (afterTurn) return;

    const ctx = gsap.context(() => {
      const photo = el.querySelector<HTMLElement>(".page-right .hero-photo");
      if (photo) {
        gsap.fromTo(
          photo,
          { clipPath: "inset(14% 16% 14% 16%)", autoAlpha: 0.4 },
          { clipPath: "inset(0% 0% 0% 0%)", autoAlpha: 1, duration: 1.15, ease: "power3.out" },
        );
      }
      gsap.from(el.querySelectorAll(".hero-caption"), {
        autoAlpha: 0,
        y: 24,
        duration: 0.8,
        ease: "power3.out",
        delay: 0.35,
      });
      gsap.from(el.querySelectorAll(".course-head > *"), {
        autoAlpha: 0,
        yPercent: 70,
        duration: 0.75,
        ease: "power4.out",
        stagger: 0.09,
      });
      // Rows carry a CSS transform transition for their hover nudge. A plain
      // .from() can read a row's resting place mid-transition and leave it
      // there (shifted left, thumbnail clipped), so the end is stated outright,
      // the transition is off during the reveal, and every inline style goes
      // afterwards so hover works again.
      const rows = el.querySelectorAll(".cdish");
      gsap.set(rows, { transition: "none" });
      gsap.fromTo(
        rows,
        { autoAlpha: 0, x: -26, filter: "blur(9px)" },
        {
          autoAlpha: 1,
          x: 0,
          filter: "blur(0px)",
          duration: 0.7,
          ease: "power3.out",
          stagger: 0.1,
          delay: 0.18,
          clearProps: "transform,filter,opacity,visibility,transition",
        },
      );
    }, el);
    return () => ctx.revert();
  }, [index]);

  const baseLeftIdx = flip?.dir === "prev" ? flip.to : index;
  const baseRightIdx = flip?.dir === "next" ? flip.to : index;
  const baseLeft = COURSES[baseLeftIdx] ?? COURSES[index]!;
  const baseRight = COURSES[baseRightIdx] ?? COURSES[index]!;

  const to = flip ? COURSES[flip.to]! : null;
  const lbActive = current.items[activeItem] ?? current.items[0]!;
  const lbSrc = lbActive.image ?? current.photo;

  return (
    <div className="menu-book">
      <div className="menu-book-bg" aria-hidden="true">
        <Image src={asset("/images/fire-statement.jpg")} alt="" fill sizes="100vw" className="menu-book-bg-img" priority />
      </div>

      <div className="menu-book-stage">
        <div className="book-frame" ref={frameRef}>
          {/* the leather-bound cover holds the paper block */}
          <div className="book-cover" ref={coverRef}>
            <span className="book-cover-grain" aria-hidden="true" />
            <span className="book-cover-rule" aria-hidden="true" />

            <div
              className="book-block"
              style={
                {
                  // pages already read pile up on the left, unread ones on the right
                  "--stack-l": (0.5 + index / (TOTAL - 1)).toFixed(3),
                  "--stack-r": (1.5 - index / (TOTAL - 1)).toFixed(3),
                } as CSSProperties
              }
            >
              {/* visible page thickness on the fore-edges */}
              <span className="book-stack book-stack--l" aria-hidden="true" />
              <span className="book-stack book-stack--r" aria-hidden="true" />

              <div
                className="book"
                aria-live="polite"
                onTouchStart={onTouchStart}
                onTouchEnd={onTouchEnd}
                onTouchCancel={() => (swipeRef.current = null)}
              >
                {/* base spread */}
                <div className="book-leaf book-leaf--base" ref={staticRef}>
                  <div className="book-page book-page--left">
                    <LeftPage
                      course={baseLeft}
                      index={baseLeftIdx}
                      interactive={!flipping}
                      onHoverDish={setActiveItem}
                    />
                  </div>
                  <div className="book-page book-page--right">
                    <RightPage
                      course={baseRight}
                      activeIdx={flipping ? 0 : activeItem}
                      spreadNumber={baseRightIdx + 1}
                      onZoom={flipping ? undefined : () => setZoom(true)}
                    />
                  </div>
                </div>

                {/* curved spine + inner page-curl shadows */}
                <span className="book-gutter" aria-hidden="true" />
                <span className="book-curl book-curl--l" aria-hidden="true" />
                <span className="book-curl book-curl--r" aria-hidden="true" />

                {/* Satin ribbon lying in the gutter. It lives inside the book's
                    3D space so the browser depth-sorts it against the turning
                    leaf: a lifted page passes over it, while a flat page (the
                    start and end of a turn) stays under it — no pop. */}
                <span className="book-ribbon" aria-hidden="true" />

                {/* turning leaf — a physically curling page */}
                {flip && to ? (
                  <CurlLeaf
                    key={`${flip.from}-${flip.to}`}
                    dir={flip.dir}
                    sheets={Math.abs(flip.to - flip.from)}
                    onComplete={commitFlip}
                    front={
                      flip.dir === "next" ? (
                        <RightPage
                          course={current}
                          activeIdx={flip.item}
                          spreadNumber={index + 1}
                          still={flip.photo}
                        />
                      ) : (
                        <LeftPage course={current} index={index} interactive={false} />
                      )
                    }
                    back={
                      flip.dir === "next" ? (
                        <LeftPage course={to} index={flip.to} interactive={false} />
                      ) : (
                        <RightPage course={to} activeIdx={0} spreadNumber={flip.to + 1} still={PHOTO_START} />
                      )
                    }
                  />
                ) : null}
              </div>

              {/* ornate gilded corners */}
              <span className="book-corner book-corner--tl" aria-hidden="true" />
              <span className="book-corner book-corner--tr" aria-hidden="true" />
              <span className="book-corner book-corner--bl" aria-hidden="true" />
              <span className="book-corner book-corner--br" aria-hidden="true" />
            </div>

          </div>

          {/* chapter thumb-tabs along the fore-edge */}
          <ChapterTabs activeId={COURSES[target]!.id} interactive onNav={go} />

          <div className="book-nav">
            {/* keeps the floating reserve button off these while they are on screen */}
            <span className="book-nav-quiet" data-quiet-cta aria-hidden="true" />
            <button
              type="button"
              className="book-arrow"
              onClick={() => turnFromArrow(prev)}
              disabled={target === 0}
              aria-label={`Previous course${target > 0 ? `: ${COURSES[target - 1]!.label}` : ""}`}
            >
              <ArrowLeft size={19} aria-hidden />
              <span className="book-arrow-label">{COURSES[target - 1]?.label}</span>
            </button>
            <button
              type="button"
              className="book-arrow"
              onClick={() => turnFromArrow(next)}
              disabled={target === TOTAL - 1}
              aria-label={`Next course${target < TOTAL - 1 ? `: ${COURSES[target + 1]!.label}` : ""}`}
            >
              <span className="book-arrow-label">{COURSES[target + 1]?.label}</span>
              <ArrowRight size={19} aria-hidden />
            </button>
          </div>
        </div>
      </div>

      {/* full-screen image experience */}
      <div
        className={`mb-lightbox${zoom ? " is-open" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label={`${lbActive.name} — full screen`}
        aria-hidden={!zoom}
        onClick={() => setZoom(false)}
      >
        <button type="button" className="mb-lb-close" onClick={() => setZoom(false)} aria-label="Close image">
          <X size={20} aria-hidden />
        </button>
        {itemCount > 1 ? (
          <>
            <button
              type="button"
              className="mb-lb-nav mb-lb-prev"
              onClick={(e) => {
                e.stopPropagation();
                lbPrev();
              }}
              aria-label="Previous dish"
            >
              <ArrowLeft size={20} aria-hidden />
            </button>
            <button
              type="button"
              className="mb-lb-nav mb-lb-next"
              onClick={(e) => {
                e.stopPropagation();
                lbNext();
              }}
              aria-label="Next dish"
            >
              <ArrowRight size={20} aria-hidden />
            </button>
          </>
        ) : null}
        <figure className="mb-lightbox-figure" onClick={(e) => e.stopPropagation()}>
          <Image src={asset(lbSrc)} alt={lbActive.imageAlt ?? lbActive.name} fill sizes="90vw" className="mb-lightbox-pic" />
          <figcaption className="mb-lightbox-cap">
            <h3>{lbActive.name}</h3>
            <p>{lbActive.note}</p>
          </figcaption>
        </figure>
      </div>
    </div>
  );
}

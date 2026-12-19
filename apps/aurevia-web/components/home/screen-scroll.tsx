"use client";

import gsap from "gsap";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

let activeTween: gsap.core.Tween | null = null;
let controllerId = 0;

function screens() {
  return Array.from(document.querySelectorAll<HTMLElement>("main [data-screen]"));
}

function pageMax() {
  return Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
}

function screenTop(screen: HTMLElement) {
  return screen.getBoundingClientRect().top + window.scrollY;
}

function canScrollInside(target: EventTarget | null, delta: number) {
  if (!(target instanceof Element)) return false;
  let node: Element | null = target;
  while (node && node !== document.body) {
    const style = window.getComputedStyle(node);
    const scrollable = style.overflowY === "auto" || style.overflowY === "scroll";
    if (scrollable && node.scrollHeight > node.clientHeight + 2) {
      const atTop = node.scrollTop <= 1;
      const atBottom = node.scrollTop + node.clientHeight >= node.scrollHeight - 2;
      if (delta > 0 && !atBottom) return true;
      if (delta < 0 && !atTop) return true;
    }
    node = node.parentElement;
  }
  return false;
}

function nearest(list: HTMLElement[]) {
  const max = pageMax();
  const last = list[list.length - 1];
  if (last && window.scrollY >= max - 12 && max > screenTop(last) + 48) return list.length;
  let best = 0;
  let bestDistance = Number.POSITIVE_INFINITY;
  list.forEach((screen, index) => {
    const distance = Math.abs(screen.getBoundingClientRect().top);
    if (distance < bestDistance) {
      bestDistance = distance;
      best = index;
    }
  });
  return best;
}

function jump(top: number) {
  window.scrollTo({ top, left: 0, behavior: "instant" });
}

export function ScreenScroll() {
  const pathname = usePathname();

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || screens().length < 2) return;

    const id = ++controllerId;
    activeTween?.kill();
    let busyUntil = 0;

    const go = (next: number) => {
      if (id !== controllerId) return;
      const list = screens();
      if (list.length < 2) return;
      const footer = list.length;
      const current = nearest(list);
      const target = Math.max(0, Math.min(next, footer));
      const end = pageMax();
      const last = list[footer - 1];
      const resolved = target === footer && last && end <= screenTop(last) + 8 ? footer - 1 : target;
      if (resolved === current) return;

      const step = list[resolved];
      const destination = resolved === footer || !step ? end : screenTop(step);
      const state = { pos: window.scrollY };
      busyUntil = performance.now() + 1350;
      activeTween?.kill();
      activeTween = gsap.to(state, {
        pos: destination,
        duration: 1.15,
        ease: "power3.inOut",
        onUpdate: () => {
          jump(state.pos);
        },
        onComplete: () => {
          jump(destination);
        },
      });
    };

    const typing = (target: EventTarget | null) => {
      if (document.body.style.overflow === "hidden") return true;
      return target instanceof Element && Boolean(target.closest("input, textarea, select, [contenteditable='true']"));
    };

    const onWheel = (event: WheelEvent) => {
      if (id !== controllerId || event.ctrlKey || screens().length < 2 || typing(event.target)) return;
      if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
      if (canScrollInside(event.target, event.deltaY)) return;
      event.preventDefault();
      if (performance.now() < busyUntil || event.deltaY === 0) return;
      const pixels = event.deltaMode === WheelEvent.DOM_DELTA_PIXEL;
      if (pixels && Math.abs(event.deltaY) < 16) return;
      go(nearest(screens()) + (event.deltaY > 0 ? 1 : -1));
    };

    const onKey = (event: KeyboardEvent) => {
      if (id !== controllerId || event.metaKey || event.ctrlKey || event.altKey || screens().length < 2 || typing(event.target)) return;
      const nextKey = event.key === "ArrowDown" || event.key === "PageDown" || (event.key === " " && !event.shiftKey);
      const prevKey = event.key === "ArrowUp" || event.key === "PageUp" || (event.key === " " && event.shiftKey);
      if (event.key === "Home") {
        event.preventDefault();
        busyUntil = 0;
        go(0);
        return;
      }
      if (event.key === "End") {
        event.preventDefault();
        busyUntil = 0;
        go(screens().length);
        return;
      }
      if (!nextKey && !prevKey) return;
      event.preventDefault();
      if (performance.now() < busyUntil) return;
      go(nearest(screens()) + (nextKey ? 1 : -1));
    };

    let touchX = 0;
    let touchY = 0;
    let touchActive = false;

    const onTouchStart = (event: TouchEvent) => {
      const touch = event.touches[0];
      if (id !== controllerId || event.touches.length !== 1 || !touch) return;
      touchX = touch.clientX;
      touchY = touch.clientY;
      touchActive = true;
    };

    const onTouchMove = (event: TouchEvent) => {
      const touch = event.touches[0];
      if (id !== controllerId || !touchActive || event.touches.length !== 1 || !touch) return;
      const deltaY = touchY - touch.clientY;
      const deltaX = touchX - touch.clientX;
      if (Math.abs(deltaX) > Math.abs(deltaY)) return;
      if (canScrollInside(event.target, deltaY)) return;
      if (Math.abs(deltaY) > 10) event.preventDefault();
    };

    const onTouchEnd = (event: TouchEvent) => {
      if (id !== controllerId || !touchActive) return;
      touchActive = false;
      if (performance.now() < busyUntil || screens().length < 2 || typing(event.target)) return;
      const touch = event.changedTouches[0];
      if (!touch) return;
      const deltaY = touchY - touch.clientY;
      const deltaX = touchX - touch.clientX;
      if (Math.abs(deltaY) < 42 || Math.abs(deltaX) > Math.abs(deltaY)) return;
      if (canScrollInside(event.target, deltaY)) return;
      go(nearest(screens()) + (deltaY > 0 ? 1 : -1));
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKey);
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("touchend", onTouchEnd);

    return () => {
      activeTween?.kill();
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
    };
  }, [pathname]);

  return null;
}

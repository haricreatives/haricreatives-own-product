"use client";

import { useEffect, useRef, useState } from "react";
import { Risen } from "@/components/stage/risen";
import { useCue } from "@/components/stage/use-cue";
import { links } from "@/data/links";
import { filmOn } from "@/lib/motion";

export function SiteFooter() {
  const root = useRef<HTMLElement>(null);
  const word = useRef<HTMLParagraphElement>(null);
  const [dark, setDark] = useState(false);
  useCue(root);

  // Whoever gets this far has had a long day: the light goes out by itself, once.
  useEffect(() => {
    if (!filmOn()) return;
    let late = 0;
    const watch = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        watch.disconnect();
        late = window.setTimeout(() => setDark(true), 1100);
      },
      { rootMargin: "0px 0px -30% 0px" },
    );
    watch.observe(word.current!);
    return () => {
      watch.disconnect();
      clearTimeout(late);
    };
  }, []);

  return (
    <footer className={`site-footer${dark ? " is-dark" : ""}`} data-cue="" ref={root}>
      <div className="footer-moon" aria-hidden>
        {Array.from({ length: 6 }, (_, i) => (
          <span key={i} />
        ))}
      </div>
      <button type="button" className="cord" aria-pressed={dark} onClick={() => setDark(!dark)}>
        <span className="cord-line" aria-hidden />
        <span className="cord-label">{dark ? "Light on" : "Light off"}</span>
      </button>
      <p className="footer-word" ref={word}>
        <Risen>Good night</Risen>
      </p>
      <div className="footer-row">
        <p>
          Overslept is a made-up bakery, designed and built by{" "}
          <a href="https://www.haricreatives.tech">HARICREATIVES</a> to show what a bakery website can do.
          There is no shop, and nothing you order here is baked.
        </p>
        <nav aria-label="Footer">
          <ul>
            {links.map((l) => (
              <li key={l.href}>
                <a href={l.href}>{l.label}</a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  );
}

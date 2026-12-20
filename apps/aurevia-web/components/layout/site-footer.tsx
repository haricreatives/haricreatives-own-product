"use client";

import gsap from "gsap";
import Link from "next/link";
import { useLayoutEffect, useRef } from "react";
import { motionTokens, sectionPresets } from "@/components/motion/motion-config";
import { registerGsap } from "@/components/motion/register-gsap";

const explore = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/projects", label: "Projects" },
  { href: "/properties", label: "Properties" },
  { href: "/invest", label: "Invest" },
  { href: "/insights", label: "Insights" },
];

const support = [
  { href: "/enquire", label: "Enquire" },
  { href: "/projects", label: "Visit a Project" },
  { href: "/faq", label: "FAQs" },
  { href: "/enquire", label: "Contact" },
];

const legal = [
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms & Conditions" },
  { href: "/disclaimer", label: "Disclaimer" },
];

/** Rendered only when a real profile URL is configured. None are set. */
const social: { href: string; label: string }[] = [];

export function SiteFooter() {
  const root = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    registerGsap();
    const scope = root.current;
    if (!scope) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const context = gsap.context(() => {
      const timeline = gsap.timeline({
        defaults: { ease: motionTokens.ease.out },
        scrollTrigger: { trigger: scope, start: motionTokens.scroll.start, once: true },
      });

      timeline.from("[data-footer-statement]", {
        y: sectionPresets.footer.y,
        autoAlpha: 0,
        duration: sectionPresets.footer.duration,
      }, 0);
      timeline.from("[data-footer-rule]", {
        scaleX: 0,
        transformOrigin: "left center",
        duration: 0.7,
      }, 0.1);
      timeline.from("[data-footer-col]", {
        y: sectionPresets.footer.y,
        autoAlpha: 0,
        duration: sectionPresets.footer.duration,
        stagger: sectionPresets.footer.stagger,
      }, 0.16);

      if (window.matchMedia("(min-width: 1024px)").matches) {
        gsap.to("[data-footer-mountains]", {
          yPercent: 3,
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

  return (
    <footer className="site-footer" ref={root}>
      <div className="footer-mountains" aria-hidden="true">
        <div className="depth-zoom">
          <img src="/aurevia/footer-mountains.jpg?v=4" alt="" data-footer-mountains />
        </div>
      </div>
      <div className="wrap footer-main">
        <div className="footer-brand">
          <p className="footer-wordmark">
            <strong>Aurevia</strong>
            <span>Estates</span>
          </p>
          <h2 className="footer-statement" data-footer-statement>
            Spaces shaped with intention.
          </h2>
          <p className="footer-note">A thoughtful approach to places, people and long-term value.</p>
          <span className="footer-rule" data-footer-rule aria-hidden="true" />
          {social.length > 0 ? (
            <div className="footer-social">
              {social.map((item) => (
                <a key={item.label} href={item.href} rel="noreferrer">
                  {item.label}
                </a>
              ))}
            </div>
          ) : null}
        </div>
        <div className="footer-columns">
          <nav className="footer-col" aria-label="Explore" data-footer-col>
            <p>Explore</p>
            {explore.map((item) => (
              <Link key={item.label} href={item.href}>
                {item.label}
              </Link>
            ))}
          </nav>
          <nav className="footer-col" aria-label="Support" data-footer-col>
            <p>Support</p>
            {support.map((item) => (
              <Link key={item.label} href={item.href}>
                {item.label}
              </Link>
            ))}
          </nav>
          <nav className="footer-col" aria-label="Legal" data-footer-col>
            <p>Legal</p>
            {legal.map((item) => (
              <Link key={item.label} href={item.href}>
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      </div>
      <div className="wrap footer-base">
        <div className="footer-base-row">
          <p>© 2026 Aurevia Estates. All rights reserved.</p>
          <p className="footer-base-note">Homes, communities and landscapes for a more considered tomorrow.</p>
        </div>
        <p className="footer-disclosure">
          Aurevia Estates is a fictional portfolio concept by{" "}
          <a href={process.env.NEXT_PUBLIC_STUDIO_URL ?? "http://localhost:3000"}>HARI CREATIVES</a>. The developments,
          settings, and notes on this site are illustrative. They are not listings, offers, or verified client work.
        </p>
      </div>
    </footer>
  );
}

"use client";

import { useEffect, useRef } from "react";
import { gsap, registerGsap, prefersReducedMotion } from "@/lib/gsap";

const meta = [
  { label: "Role", value: "Full-stack developer" },
  { label: "Based", value: "India · Worldwide" },
  { label: "Focus", value: "Design → Deployment" },
] as const;

export function FounderCard() {
  const ringRef = useRef<SVGCircleElement>(null);

  useEffect(() => {
    registerGsap();
    const ring = ringRef.current;
    if (!ring || prefersReducedMotion()) return;

    const length = ring.getTotalLength();
    gsap.set(ring, { strokeDasharray: length, strokeDashoffset: length });

    const tween = gsap.to(ring, {
      strokeDashoffset: 0,
      duration: 1.5,
      ease: "power2.out",
      scrollTrigger: { trigger: ring, start: "top 85%", once: true },
    });

    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, []);

  return (
    <div className="founder-card">
      <div className="founder-glow" aria-hidden="true" />
      <div className="founder-top">
        <div className="founder-ring">
          <svg viewBox="0 0 120 120" aria-hidden="true">
            <circle className="founder-ring-track" cx="60" cy="60" r="56" />
            <circle className="founder-ring-draw" cx="60" cy="60" r="56" ref={ringRef} />
          </svg>
          <span className="founder-mono">H</span>
        </div>
        <p className="founder-word">
          HARI <span>CREATIVES</span>
        </p>
      </div>

      <ul className="founder-meta">
        {meta.map((item) => (
          <li key={item.label}>
            <span>{item.label}</span>
            <strong>{item.value}</strong>
          </li>
        ))}
        <li>
          <span>Status</span>
          <strong className="founder-status">
            <i aria-hidden="true" />
            Open to projects
          </strong>
        </li>
      </ul>
    </div>
  );
}

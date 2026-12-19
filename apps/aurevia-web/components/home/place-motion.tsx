"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLayoutEffect } from "react";
import { motionTokens } from "@/components/motion/motion-config";

export function PlaceMotion() {
  useLayoutEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;

    gsap.registerPlugin(ScrollTrigger);
    const images = Array.from(document.querySelectorAll<HTMLImageElement>(".scene img, .closing-media img"));

    const context = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>(".scene").forEach((scene) => {
        const photo = scene.querySelector("img");
        const caption = scene.querySelector(".scene-caption");
        if (photo) {
          gsap.fromTo(
            photo,
            { scale: motionTokens.distance.sceneScale },
            {
              scale: 1,
              ease: "none",
              scrollTrigger: {
                trigger: scene,
                start: "top bottom",
                end: "bottom top",
                scrub: 0.6,
              },
            },
          );
        }
        if (caption) {
          gsap.from(caption, {
            y: motionTokens.distance.text,
            autoAlpha: 0,
            duration: motionTokens.duration.cinematic,
            ease: motionTokens.ease.out,
            scrollTrigger: {
              trigger: scene,
              start: "top 70%",
              toggleActions: "play none none reverse",
            },
          });
        }
      });

    });

    const refresh = () => ScrollTrigger.refresh();
    images.forEach((image) => {
      if (!image.complete) image.addEventListener("load", refresh, { once: true });
    });
    document.fonts?.ready.then(refresh).catch(() => undefined);

    return () => {
      images.forEach((image) => image.removeEventListener("load", refresh));
      context.revert();
    };
  }, []);

  return null;
}

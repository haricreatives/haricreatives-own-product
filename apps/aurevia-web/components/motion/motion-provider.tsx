"use client";

import { createContext, useContext, useEffect, useState } from "react";

const MotionPreferenceContext = createContext({ reduced: false });

export function MotionProvider({ children }: { children: React.ReactNode }) {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setReduced(media.matches);
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, []);

  return <MotionPreferenceContext.Provider value={{ reduced }}>{children}</MotionPreferenceContext.Provider>;
}

export function useMotionPreference() {
  return useContext(MotionPreferenceContext);
}

"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

type Theme = "dark" | "light";

/**
 * Light/dark switch. The icon shown is driven by the [data-theme] attribute in
 * CSS (not React state), so there is no hydration mismatch or first-paint flash.
 * The no-flash script in the layout sets the initial attribute before paint.
 */
export function ThemeToggle() {
  const [mounted, setMounted] = useState(false);
  const [theme, setTheme] = useState<Theme>("dark");

  useEffect(() => {
    const current = document.documentElement.getAttribute("data-theme");
    setTheme(current === "light" ? "light" : "dark");
    setMounted(true);
  }, []);

  function toggle() {
    const next: Theme = theme === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    try {
      localStorage.setItem("theme", next);
    } catch {
      /* storage may be unavailable; the attribute still applies for this session */
    }
    setTheme(next);
  }

  const label = mounted
    ? `Switch to ${theme === "dark" ? "light" : "dark"} theme`
    : "Toggle theme";

  return (
    <button type="button" className="theme-toggle" onClick={toggle} aria-label={label} title="Toggle theme">
      <Sun className="theme-toggle-sun" size={18} strokeWidth={1.7} aria-hidden="true" />
      <Moon className="theme-toggle-moon" size={18} strokeWidth={1.7} aria-hidden="true" />
    </button>
  );
}

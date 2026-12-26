"use client";

import { useEffect, useState } from "react";

/** The visitor's clock, once a page is running. Null on the server. */
export function useNow() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const timer = setInterval(tick, 15000);
    return () => clearInterval(timer);
  }, []);
  return now;
}

"use client";

import { useEffect } from "react";

// Adds .is-in to each [data-reveal] element the first time it scrolls into view.
// Content stays visible if this never runs, because hiding only starts once .motion-ready is set.
export default function ScrollReveal() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!("IntersectionObserver" in window)) return;
    const root = document.documentElement;
    const els = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0.15 },
    );
    // Anything already on screen when the page opens shows at once, without animating
    for (const el of els) {
      const r = el.getBoundingClientRect();
      if (r.top < window.innerHeight * 0.88) el.classList.add("is-in");
      else io.observe(el);
    }
    root.classList.add("motion-ready");
    return () => {
      io.disconnect();
      root.classList.remove("motion-ready");
    };
  }, []);
  return null;
}

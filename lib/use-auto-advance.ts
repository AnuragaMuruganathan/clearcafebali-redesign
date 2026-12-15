"use client";
import { useEffect, useState, type RefObject } from "react";

/**
 * Moves to the next item every few seconds, but only while the section is on screen.
 * It waits while the visitor points at or tabs into it, and never runs with reduced motion.
 */
export function useAutoAdvance(count: number, ms: number, ref: RefObject<HTMLElement | null>) {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let seen = false;
    const observer = new IntersectionObserver(([e]) => (seen = e.isIntersecting), { threshold: 0.35 });
    observer.observe(el);
    const timer = setInterval(() => {
      if (seen && !document.hidden && !el.matches(":hover, :focus-within")) setIndex((i) => (i + 1) % count);
    }, ms);
    return () => {
      observer.disconnect();
      clearInterval(timer);
    };
    // a manual choice restarts the wait
  }, [count, ms, ref, index]);
  return [index, setIndex] as const;
}

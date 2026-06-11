"use client";

import { useEffect, useState } from "react";

// Motion tiers per experience-spec §3.2/§7:
//   'full'   — desktop, fine pointer, motion allowed: parallax scrub, particles.
//   'mobile' — coarse pointer or small viewport: static composites, no scrub.
//   'static' — prefers-reduced-motion: everything at rest, no particles.
// SSR-safe: returns 'static' until mounted so the server-rendered scene is the
// finished static composition (no hydration mismatch, no motion-before-paint).
export type MotionTier = "full" | "mobile" | "static";

const QUERIES = {
  reduced: "(prefers-reduced-motion: reduce)",
  coarse: "(pointer: coarse)",
  small: "(max-width: 767px)",
} as const;

export function useMotionTier(): MotionTier {
  const [tier, setTier] = useState<MotionTier>("static");

  useEffect(() => {
    const reduced = window.matchMedia(QUERIES.reduced);
    const coarse = window.matchMedia(QUERIES.coarse);
    const small = window.matchMedia(QUERIES.small);

    const compute = () => {
      if (reduced.matches) setTier("static");
      else if (coarse.matches || small.matches) setTier("mobile");
      else setTier("full");
    };

    compute();
    const lists = [reduced, coarse, small];
    lists.forEach((mq) => mq.addEventListener("change", compute));
    return () => lists.forEach((mq) => mq.removeEventListener("change", compute));
  }, []);

  return tier;
}

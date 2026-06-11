// Lazy GSAP + ScrollTrigger loader (experience-spec §7: animation JS arrives
// after hydration, only when a component actually requests it; ≤60KB budget).
// The dynamic imports keep gsap out of every entry chunk; the cached promise
// guarantees registerPlugin runs exactly once.

export type GsapBundle = {
  gsap: typeof import("gsap").gsap;
  ScrollTrigger: typeof import("gsap/ScrollTrigger").ScrollTrigger;
};

let bundle: Promise<GsapBundle> | null = null;

export function loadGsap(): Promise<GsapBundle> {
  if (!bundle) {
    bundle = Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(
      ([gsapModule, scrollTriggerModule]) => {
        const { gsap } = gsapModule;
        const { ScrollTrigger } = scrollTriggerModule;
        gsap.registerPlugin(ScrollTrigger);
        return { gsap, ScrollTrigger };
      },
    );
  }
  return bundle;
}

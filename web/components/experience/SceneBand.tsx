"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { loadGsap } from "@/lib/experience/gsap";
import { useMotionTier } from "@/lib/experience/motion-tier";
import {
  LayerFallbackArt,
  REALM_SCENES,
  SCENE_LAYERS,
  type Realm,
  type SceneLayer,
} from "./realm-art";

// The realm "scene band" (experience-spec §2.2): a 4-layer parallax vista.
// Each layer is a PNG slot at /realms/<realm>/scene-<layer>.png rendered above
// its coded CSS fallback (§6.7) — dropping real art into /public upgrades the
// scene with zero code changes; until then the fallback IS the scene.
//
// Motion tiers (§3.2/§7): 'full' scrubs far/mid/near with ScrollTrigger at
// roughly 15/40/70% scroll speed; 'mobile' and 'static' render the composed
// scene at rest. The band has a fixed height, so layers (and lazy images)
// can never shift layout.

// Parallax travel per layer, as yPercent of the oversized layer. The layer is
// 130% of band height with -15% overflow each side, so these stay seamless.
const PARALLAX: Record<SceneLayer, number> = {
  sky: 0,
  far: 3, // ~15% scroll speed
  mid: 7, // ~40%
  near: 11, // ~70%
};

export function SceneBand({
  realm,
  height = "45vh",
  children,
}: {
  realm: Realm;
  height?: string;
  children?: ReactNode;
}) {
  const tier = useMotionTier();
  const sectionRef = useRef<HTMLElement>(null);
  const layerRefs = useRef<Partial<Record<SceneLayer, HTMLDivElement | null>>>({});
  const scene = REALM_SCENES[realm];

  useEffect(() => {
    if (tier !== "full") return;
    const section = sectionRef.current;
    if (!section) return;

    let cancelled = false;
    let cleanup: (() => void) | null = null;

    loadGsap().then(({ gsap }) => {
      if (cancelled) return;
      const tweens = SCENE_LAYERS.filter((l) => PARALLAX[l] > 0).flatMap((layer) => {
        const el = layerRefs.current[layer];
        if (!el) return [];
        return gsap.fromTo(
          el,
          { yPercent: -PARALLAX[layer] },
          {
            yPercent: PARALLAX[layer],
            ease: "none",
            scrollTrigger: {
              trigger: section,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          },
        );
      });
      cleanup = () => {
        tweens.forEach((t) => {
          t.scrollTrigger?.kill();
          t.kill();
        });
      };
    });

    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, [tier, realm]);

  return (
    <section
      ref={sectionRef}
      data-scene-band={realm}
      className="relative overflow-hidden"
      style={{ height, background: "var(--bg-deep)" }}
    >
      {SCENE_LAYERS.map((layer) => (
        <div
          key={layer}
          ref={(el) => {
            layerRefs.current[layer] = el;
          }}
          aria-hidden
          className="absolute inset-x-0 will-change-transform"
          // Oversized so parallax travel never reveals a seam (§6.3).
          style={
            PARALLAX[layer] > 0
              ? { top: "-15%", height: "130%" }
              : { top: 0, height: "100%" }
          }
        >
          <LayerFallbackArt art={scene[layer]} />
          {/* PNG slot — paints over the fallback once art exists. A missing
              file stays invisible (opacity flips on successful load only).
              Plain <img>: next/image 404s loudly on absent optional art. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`/realms/${realm}/scene-${layer}.png`}
            alt=""
            loading="lazy"
            decoding="async"
            className="pixel-art absolute inset-0 h-full w-full object-cover opacity-0"
            onLoad={(e) => {
              e.currentTarget.style.opacity = "1";
            }}
          />
        </div>
      ))}

      {/* Readability scrim + content slot (realm title etc.) */}
      {children && (
        <div
          className="relative z-10 flex h-full items-center justify-center"
          style={{
            background:
              "radial-gradient(ellipse 60% 50% at 50% 50%, var(--bg-overlay) 0%, transparent 75%)",
          }}
        >
          {children}
        </div>
      )}
    </section>
  );
}

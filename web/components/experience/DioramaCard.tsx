"use client";

import Link from "next/link";
import { useMotionTier } from "@/lib/experience/motion-tier";
import {
  LayerFallbackArt,
  REALM_LABELS,
  REALM_SCENES,
  type Realm,
  type SceneLayer,
} from "./realm-art";

// Category card as a living diorama (experience-spec §2.1): a window into the
// realm built from 3 parallax-ish layers. Each layer is a PNG slot at
// /realms/<realm>/diorama-<n>.png above a simplified version of the realm's
// coded scene fallback (§6.7) — art drops in later with zero code changes.
//
// Hover: the layers shift up to ~6px (transform-only tilt) and the card lifts
// with the magenta border per the .entity-card tokens. In the 'static' tier
// the tilt is suppressed; the resting composition is the design.
//
// Sprite slot: /realms/<realm>/sprite.png, a horizontal 4-frame 96×96 sheet
// driven by a CSS steps() animation — zero JS, harmless when absent
// (background images fail silently), frozen on frame 1 under reduced motion
// via the global reduced-motion rule.

// Diorama layer composition: back = sky wash, middle = far+mid silhouettes,
// front = near silhouettes. Hover tilt offsets in px (≤6 per §2.1).
const DIORAMA_LAYERS: { slot: number; layers: SceneLayer[]; tilt: number }[] = [
  { slot: 1, layers: ["sky"], tilt: 0 },
  { slot: 2, layers: ["far", "mid"], tilt: 3 },
  { slot: 3, layers: ["near"], tilt: 6 },
];

const SPRITE_KEYFRAMES =
  "@keyframes diorama-sprite { to { background-position-x: -384px; } }";

export function DioramaCard({
  realm,
  title,
  description,
  href,
}: {
  realm: Realm;
  title: string;
  description?: string;
  href: string;
}) {
  const tier = useMotionTier();
  const scene = REALM_SCENES[realm];
  const tiltOn = tier !== "static";

  return (
    <Link
      href={href}
      className="group block h-full transition-all"
      style={{
        background: "var(--bg-surface)",
        border: "1px solid var(--border-subtle)",
        borderRadius: "var(--radius-lg)",
        transitionDuration: "var(--duration-fast)",
        overflow: "hidden",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = "var(--border-accent)";
        e.currentTarget.style.transform = "translateY(-2px)";
        e.currentTarget.style.boxShadow = "var(--shadow-md), var(--glow-magenta-soft)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = "var(--border-subtle)";
        e.currentTarget.style.transform = "";
        e.currentTarget.style.boxShadow = "";
      }}
    >
      <style>{SPRITE_KEYFRAMES}</style>

      {/* The diorama window — fixed aspect ratio so layers and lazy art can
          never shift layout (CLS protection). */}
      <div
        aria-hidden
        className="relative w-full overflow-hidden"
        style={{ aspectRatio: "16 / 10", background: "var(--bg-deep)" }}
      >
        {DIORAMA_LAYERS.map(({ slot, layers, tilt }) => (
          <div
            key={slot}
            className="absolute inset-0 transition-transform"
            style={{
              transitionDuration: "var(--duration-fast)",
              transitionTimingFunction: "var(--ease-out)",
              transform:
                tiltOn && tilt > 0 ? undefined : "translateY(0)",
              // Tilt is applied via the group-hover utility below; inline
              // CSS var carries the per-layer distance.
              ["--tilt" as string]: tiltOn ? `-${tilt}px` : "0px",
            }}
            data-diorama-layer={slot}
          >
            <div className="absolute inset-0 transition-transform duration-200 group-hover:[transform:translateY(var(--tilt))]">
              {layers.map((layer) => (
                <LayerFallbackArt key={layer} art={scene[layer]} />
              ))}
              {/* PNG slot for this diorama layer */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`/realms/${realm}/diorama-${slot}.png`}
                alt=""
                loading="lazy"
                decoding="async"
                className="pixel-art absolute inset-0 h-full w-full object-cover opacity-0"
                onLoad={(e) => {
                  e.currentTarget.style.opacity = "1";
                }}
              />
            </div>
          </div>
        ))}

        {/* Sprite-sheet slot: 4 frames of 96×96, looping slow. Absent file =
            empty transparent div. */}
        <div
          className="pixel-art absolute"
          style={{
            right: "6%",
            bottom: "8%",
            width: "96px",
            height: "96px",
            transform: "scale(0.5)",
            transformOrigin: "bottom right",
            backgroundImage: `url('/realms/${realm}/sprite.png')`,
            backgroundRepeat: "no-repeat",
            animation: "diorama-sprite 1.6s steps(4) infinite",
          }}
        />
      </div>

      {/* Card text */}
      <div style={{ padding: "var(--space-6, 1.5rem)" }} className="p-6">
        <span
          className="font-display text-2xl block"
          style={{ color: "var(--text-primary)" }}
        >
          {title}
        </span>
        <span
          className="font-ui text-xs block mt-1 tracking-wider uppercase"
          style={{ color: "var(--highlight-cyan)" }}
        >
          {REALM_LABELS[realm]}
        </span>
        {description && (
          <span
            className="font-body text-sm block mt-3"
            style={{ color: "var(--text-secondary)", lineHeight: "var(--leading-normal)" }}
          >
            {description}
          </span>
        )}
      </div>
    </Link>
  );
}

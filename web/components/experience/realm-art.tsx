import type { CSSProperties } from "react";

// Coded fallback art per realm (experience-spec §6.7): token-gradient skies +
// CSS-drawn silhouette shapes, one motif per realm per §5. These render the
// "finished-looking" scene whenever a real PNG layer is absent; PNGs dropped
// into /public/realms/<realm>/ paint on top with zero code changes.
//
// Everything is derived from the design tokens — silhouettes use the bg ramp,
// light sources use the cyan family, accents the magenta family. Alpha
// variants come from color-mix so the palette source of truth stays in
// globals.css. (Percent coordinates of the drawn shapes are art, not layout
// tokens — they're the CSS equivalent of pixels in a sprite.)

export type Realm =
  | "tolkien"
  | "dnd"
  | "elder-scrolls"
  | "wow"
  | "generic-fantasy"
  | "named-creatures";

export type SceneLayer = "sky" | "far" | "mid" | "near";

export const SCENE_LAYERS: SceneLayer[] = ["sky", "far", "mid", "near"];

export const REALM_LABELS: Record<Realm, string> = {
  tolkien: "The Westward Vale",
  dnd: "The Arcane Ward",
  "elder-scrolls": "The Aurora Ruins",
  wow: "The Riven Sky",
  "generic-fantasy": "The Star Sea",
  "named-creatures": "The Deep Roost",
};

export type LayerFallback = {
  /** Full-bleed wash (gradients, starfields) applied to an inset-0 div. */
  base?: CSSProperties;
  /** Absolutely-positioned silhouette shapes (clip-path polygons etc.). */
  shapes?: CSSProperties[];
};

// ---------------------------------------------------------------- helpers --

/** color-mix alpha variant of a token. */
const mix = (token: string, pct: number) =>
  `color-mix(in srgb, var(${token}) ${pct}%, transparent)`;

/** Deterministic pseudo-random dot field (stars, windows, motes) as stacked
 *  radial-gradients. Deterministic so SSR and client markup match. */
function dots(
  count: number,
  seed: number,
  color: string,
  opts: { maxY?: number; minSize?: number; maxSize?: number } = {},
): string {
  const { maxY = 100, minSize = 1, maxSize = 2 } = opts;
  let s = seed;
  const rnd = () => ((s = (s * 9301 + 49297) % 233280), s / 233280);
  const layers: string[] = [];
  for (let i = 0; i < count; i++) {
    const x = (rnd() * 100).toFixed(1);
    const y = (rnd() * maxY).toFixed(1);
    const size = (minSize + rnd() * (maxSize - minSize)).toFixed(1);
    layers.push(
      `radial-gradient(${size}px ${size}px at ${x}% ${y}%, ${color} 60%, transparent 61%)`,
    );
  }
  return layers.join(", ");
}

/** Jagged silhouette rising from the bottom of its box (mountains, hills). */
function ridge(heights: number[]): string {
  const step = 100 / (heights.length - 1);
  const pts = heights.map((h, i) => `${(i * step).toFixed(1)}% ${h}%`);
  return `polygon(${pts.join(", ")}, 100% 100%, 0% 100%)`;
}

/** Jagged silhouette hanging from the top of its box (stalactites). */
function hangingRidge(heights: number[]): string {
  const step = 100 / (heights.length - 1);
  const pts = heights.map((h, i) => `${(i * step).toFixed(1)}% ${h}%`);
  return `polygon(0% 0%, 100% 0%, ${pts.slice().reverse().join(", ")})`;
}

/** Night-sky base gradient with optional washes layered on top. */
function sky(...above: string[]): CSSProperties {
  return {
    background: [
      ...above,
      "linear-gradient(to bottom, var(--bg-deep) 0%, var(--bg-night) 70%, var(--bg-surface) 100%)",
    ].join(", "),
  };
}

/** A glowing disc (moon, city light) as a layered radial gradient. */
function disc(x: string, y: string, r: number, color: string, halo: string): string {
  return [
    `radial-gradient(circle ${r * 3.5}px at ${x} ${y}, ${halo} 0%, transparent 70%)`,
    `radial-gradient(circle ${r}px at ${x} ${y}, ${color} 0 98%, transparent 100%)`,
  ].join(", ");
}

// ------------------------------------------------------------ the realms --

export const REALM_SCENES: Record<Realm, Record<SceneLayer, LayerFallback>> = {
  // Tolkien — misty layered mountains, a distant white-cyan city light, a
  // river thread catching the moon.
  tolkien: {
    sky: {
      base: sky(
        disc("24%", "26%", 14, "var(--highlight-pale)", mix("--highlight-pale", 22)),
        dots(36, 11, mix("--highlight-pale", 70), { maxY: 65 }),
      ),
    },
    far: {
      shapes: [
        {
          left: 0,
          right: 0,
          bottom: 0,
          height: "68%",
          background: "linear-gradient(to bottom, var(--bg-surface-2), var(--bg-surface))",
          clipPath: ridge([55, 30, 48, 14, 38, 26, 52, 20, 44, 60]),
        },
        // mist pooling against the far range
        {
          left: 0,
          right: 0,
          bottom: 0,
          height: "42%",
          background: `linear-gradient(to top, ${mix("--highlight-cyan", 9)}, transparent)`,
        },
        // the distant white-cyan city light
        {
          left: "60%",
          bottom: "33%",
          width: "8%",
          height: "10%",
          background: `radial-gradient(ellipse 50% 50% at 50% 60%, ${mix("--highlight-pale", 85)} 0%, ${mix("--highlight-cyan", 35)} 40%, transparent 75%)`,
        },
      ],
    },
    mid: {
      shapes: [
        {
          left: 0,
          right: 0,
          bottom: 0,
          height: "46%",
          background: "linear-gradient(to bottom, var(--bg-night), var(--bg-surface))",
          clipPath: ridge([70, 42, 58, 28, 50, 64, 36, 55, 75]),
        },
      ],
    },
    near: {
      shapes: [
        {
          left: 0,
          right: 0,
          bottom: 0,
          height: "30%",
          background: "var(--bg-deep)",
          clipPath: ridge([45, 30, 50, 38, 25, 42, 35]),
        },
        // the river thread, winding toward the viewer
        {
          left: "38%",
          bottom: 0,
          width: "26%",
          height: "26%",
          background: `linear-gradient(to bottom, ${mix("--highlight-cyan", 30)}, ${mix("--highlight-cyan", 60)})`,
          clipPath:
            "polygon(46% 0%, 52% 0%, 62% 25%, 55% 50%, 68% 75%, 80% 100%, 30% 100%, 45% 70%, 38% 45%, 48% 22%)",
        },
      ],
    },
  },

  // D&D — wizard-city rooftops, floating glyph motes, magenta-lit windows.
  dnd: {
    sky: {
      base: sky(
        dots(26, 23, mix("--highlight-pale", 65), { maxY: 55 }),
        `linear-gradient(to top, ${mix("--accent-magenta", 13)}, transparent 50%)`,
      ),
    },
    far: {
      shapes: [
        {
          left: 0,
          right: 0,
          bottom: 0,
          height: "58%",
          background: "linear-gradient(to bottom, var(--bg-surface-2), var(--bg-surface))",
          clipPath:
            "polygon(0% 42%, 7% 42%, 7% 26%, 9% 14%, 11% 26%, 11% 42%, 20% 42%, 20% 50%, 30% 50%, 30% 30%, 33% 30%, 33% 22%, 35% 12%, 37% 22%, 37% 46%, 48% 46%, 48% 36%, 56% 36%, 56% 52%, 66% 52%, 66% 28%, 69% 18%, 72% 28%, 72% 44%, 82% 44%, 82% 34%, 90% 34%, 90% 48%, 100% 48%, 100% 100%, 0% 100%)",
        },
      ],
    },
    mid: {
      shapes: [
        {
          left: 0,
          right: 0,
          bottom: 0,
          height: "40%",
          background: "linear-gradient(to bottom, var(--bg-night), var(--bg-surface))",
          clipPath:
            "polygon(0% 30%, 10% 30%, 10% 12%, 14% 0%, 18% 12%, 18% 38%, 32% 38%, 32% 20%, 42% 20%, 42% 44%, 58% 44%, 58% 16%, 62% 4%, 66% 16%, 66% 34%, 78% 34%, 78% 24%, 88% 24%, 88% 40%, 100% 40%, 100% 100%, 0% 100%)",
        },
        // magenta-lit windows scattered through the rooftop band
        {
          left: 0,
          right: 0,
          bottom: 0,
          height: "32%",
          background: dots(18, 41, mix("--accent-magenta-hi", 80), {
            minSize: 1.5,
            maxSize: 2.5,
          }),
        },
        // floating glyph motes drifting above the city
        {
          left: 0,
          right: 0,
          top: "20%",
          height: "45%",
          background: dots(9, 67, mix("--highlight-cyan", 80), {
            minSize: 2,
            maxSize: 3.5,
          }),
        },
      ],
    },
    near: {
      shapes: [
        {
          left: 0,
          right: 0,
          bottom: 0,
          height: "16%",
          background: "var(--bg-deep)",
          clipPath:
            "polygon(0% 40%, 12% 40%, 12% 10%, 22% 10%, 22% 55%, 60% 55%, 60% 25%, 74% 25%, 74% 0%, 80% 0%, 80% 45%, 100% 45%, 100% 100%, 0% 100%)",
        },
      ],
    },
  },

  // Elder Scrolls — standing stones and ruin silhouettes under a cyan aurora.
  "elder-scrolls": {
    sky: {
      base: sky(
        `linear-gradient(104deg, transparent 18%, ${mix("--highlight-cyan", 20)} 32%, transparent 46%, ${mix("--highlight-cyan", 12)} 58%, transparent 72%)`,
        `linear-gradient(96deg, transparent 30%, ${mix("--highlight-pale", 10)} 42%, transparent 55%)`,
        dots(30, 53, mix("--highlight-pale", 60), { maxY: 60 }),
      ),
    },
    far: {
      shapes: [
        {
          left: 0,
          right: 0,
          bottom: 0,
          height: "44%",
          background: "linear-gradient(to bottom, var(--bg-surface-2), var(--bg-surface))",
          clipPath: ridge([60, 38, 52, 30, 58, 22, 46, 55, 35, 65]),
        },
        // a broken ruin wall on the far ridge
        {
          left: "70%",
          bottom: "28%",
          width: "10%",
          height: "16%",
          background: "var(--bg-surface-2)",
          clipPath:
            "polygon(0% 100%, 0% 30%, 12% 30%, 12% 55%, 30% 55%, 30% 10%, 44% 10%, 44% 40%, 70% 40%, 70% 70%, 100% 70%, 100% 100%)",
        },
      ],
    },
    mid: {
      shapes: [
        // ground band the stones stand on
        {
          left: 0,
          right: 0,
          bottom: 0,
          height: "18%",
          background: "linear-gradient(to bottom, var(--bg-night), var(--bg-surface))",
          clipPath: ridge([35, 22, 30, 18, 28, 32]),
        },
        // the standing stones — a half-circle in perspective
        {
          left: "16%",
          bottom: "13%",
          width: "4%",
          height: "26%",
          background: "var(--bg-night)",
          clipPath: "polygon(18% 0%, 82% 4%, 100% 100%, 0% 100%)",
        },
        {
          left: "30%",
          bottom: "11%",
          width: "5%",
          height: "33%",
          background: "var(--bg-night)",
          clipPath: "polygon(12% 4%, 80% 0%, 100% 100%, 0% 100%)",
        },
        {
          left: "47%",
          bottom: "10%",
          width: "5.5%",
          height: "37%",
          background: "var(--bg-night)",
          clipPath: "polygon(20% 0%, 84% 5%, 100% 100%, 0% 100%)",
        },
        {
          left: "64%",
          bottom: "11%",
          width: "5%",
          height: "31%",
          background: "var(--bg-night)",
          clipPath: "polygon(16% 5%, 86% 0%, 100% 100%, 0% 100%)",
        },
        {
          left: "78%",
          bottom: "13%",
          width: "4%",
          height: "24%",
          background: "var(--bg-night)",
          clipPath: "polygon(20% 0%, 80% 6%, 100% 100%, 0% 100%)",
        },
        // aurora light catching the stone tops
        {
          left: "14%",
          bottom: "26%",
          width: "70%",
          height: "14%",
          background: `linear-gradient(to bottom, ${mix("--highlight-cyan", 14)}, transparent)`,
        },
      ],
    },
    near: {
      shapes: [
        {
          left: 0,
          right: 0,
          bottom: 0,
          height: "10%",
          background: "var(--bg-deep)",
          clipPath: ridge([50, 25, 45, 30, 55, 35]),
        },
        // a fallen stone, foreground left
        {
          left: "4%",
          bottom: "2%",
          width: "12%",
          height: "9%",
          background: "var(--bg-deep)",
          clipPath: "polygon(5% 60%, 30% 10%, 85% 0%, 100% 50%, 90% 100%, 0% 100%)",
        },
      ],
    },
  },

  // WoW — floating islands, twin moons (one cyan, one magenta).
  wow: {
    sky: {
      base: sky(
        disc("66%", "20%", 18, "var(--highlight-cyan-hi)", mix("--highlight-cyan", 28)),
        disc("80%", "36%", 11, "var(--accent-pink)", mix("--accent-magenta", 25)),
        dots(30, 77, mix("--highlight-pale", 60), { maxY: 60 }),
      ),
    },
    far: {
      shapes: [
        {
          left: "12%",
          top: "26%",
          width: "13%",
          height: "12%",
          background: "var(--bg-surface-2)",
          clipPath: "polygon(10% 20%, 90% 12%, 100% 40%, 58% 100%, 34% 76%, 0% 44%)",
        },
        {
          left: "38%",
          top: "16%",
          width: "9%",
          height: "9%",
          background: "var(--bg-surface-2)",
          clipPath: "polygon(6% 24%, 94% 16%, 100% 46%, 52% 100%, 28% 70%, 0% 48%)",
        },
        // distant ground far below
        {
          left: 0,
          right: 0,
          bottom: 0,
          height: "22%",
          background: "linear-gradient(to bottom, var(--bg-surface-2), var(--bg-surface))",
          clipPath: ridge([60, 40, 55, 35, 50, 62]),
        },
      ],
    },
    mid: {
      shapes: [
        {
          left: "52%",
          top: "32%",
          width: "22%",
          height: "20%",
          background: "linear-gradient(to bottom, var(--bg-surface), var(--bg-night))",
          clipPath: "polygon(8% 22%, 92% 14%, 100% 42%, 60% 100%, 36% 74%, 0% 46%)",
        },
        // cyan rim light along its upper edge
        {
          left: "52%",
          top: "32%",
          width: "22%",
          height: "5%",
          background: `linear-gradient(to bottom, ${mix("--highlight-cyan", 30)}, transparent)`,
          clipPath: "polygon(8% 60%, 92% 38%, 100% 100%, 0% 100%)",
        },
        {
          left: "8%",
          top: "48%",
          width: "15%",
          height: "14%",
          background: "linear-gradient(to bottom, var(--bg-surface), var(--bg-night))",
          clipPath: "polygon(10% 24%, 90% 14%, 100% 44%, 55% 100%, 30% 72%, 0% 48%)",
        },
      ],
    },
    near: {
      shapes: [
        // the cliff the traveler stands on
        {
          left: 0,
          bottom: 0,
          width: "52%",
          height: "26%",
          background: "var(--bg-deep)",
          clipPath: "polygon(0% 18%, 30% 8%, 55% 28%, 78% 22%, 100% 60%, 100% 100%, 0% 100%)",
        },
        {
          right: 0,
          bottom: 0,
          width: "20%",
          height: "14%",
          background: "var(--bg-deep)",
          clipPath: "polygon(0% 70%, 35% 30%, 70% 45%, 100% 10%, 100% 100%, 0% 100%)",
        },
      ],
    },
  },

  // Generic Fantasy — rolling dark hills under a dense starfield, a lone road.
  "generic-fantasy": {
    sky: {
      base: sky(
        `linear-gradient(115deg, transparent 28%, ${mix("--highlight-pale", 7)} 43%, ${mix("--highlight-pale", 13)} 50%, ${mix("--highlight-pale", 7)} 57%, transparent 72%)`,
        dots(60, 97, mix("--highlight-pale", 75), { maxY: 70 }),
        dots(20, 31, mix("--highlight-cyan", 50), { maxY: 60, maxSize: 2.5 }),
      ),
    },
    far: {
      shapes: [
        {
          left: "-15%",
          bottom: "-14%",
          width: "75%",
          height: "42%",
          background: "var(--bg-surface-2)",
          borderRadius: "50% 50% 0 0 / 100% 100% 0 0",
        },
        {
          right: "-20%",
          bottom: "-16%",
          width: "80%",
          height: "40%",
          background: "var(--bg-surface-2)",
          borderRadius: "50% 50% 0 0 / 100% 100% 0 0",
        },
      ],
    },
    mid: {
      shapes: [
        {
          left: "-25%",
          bottom: "-18%",
          width: "90%",
          height: "40%",
          background: "var(--bg-surface)",
          borderRadius: "50% 50% 0 0 / 100% 100% 0 0",
        },
        {
          right: "-30%",
          bottom: "-20%",
          width: "95%",
          height: "38%",
          background: "var(--bg-surface)",
          borderRadius: "50% 50% 0 0 / 100% 100% 0 0",
        },
      ],
    },
    near: {
      shapes: [
        {
          left: "-10%",
          bottom: "-22%",
          width: "120%",
          height: "46%",
          background: "var(--bg-deep)",
          borderRadius: "50% 50% 0 0 / 100% 100% 0 0",
        },
        // the lone road, narrowing toward the horizon
        {
          left: "42%",
          bottom: 0,
          width: "18%",
          height: "22%",
          background: `linear-gradient(to bottom, ${mix("--highlight-pale", 8)}, ${mix("--highlight-pale", 16)})`,
          clipPath: "polygon(45% 0%, 55% 0%, 88% 100%, 12% 100%)",
        },
        // the road's lantern line
        {
          left: "42%",
          bottom: 0,
          width: "18%",
          height: "26%",
          background: [
            `radial-gradient(2px 2px at 51% 12%, ${mix("--highlight-cyan", 90)} 60%, transparent 61%)`,
            `radial-gradient(2.5px 2.5px at 41% 38%, ${mix("--highlight-cyan", 90)} 60%, transparent 61%)`,
            `radial-gradient(3px 3px at 62% 64%, ${mix("--highlight-cyan", 90)} 60%, transparent 61%)`,
            `radial-gradient(3.5px 3.5px at 30% 88%, ${mix("--highlight-cyan", 90)} 60%, transparent 61%)`,
          ].join(", "),
        },
      ],
    },
  },

  // Named Creatures — cavern mouth into open sky, winged silhouettes, a
  // clutch of glowing eggs.
  "named-creatures": {
    sky: {
      base: sky(
        disc("58%", "30%", 22, "var(--highlight-pale)", mix("--highlight-pale", 20)),
        dots(34, 13, mix("--highlight-pale", 65), { maxY: 70 }),
      ),
    },
    far: {
      shapes: [
        {
          left: 0,
          right: 0,
          bottom: "8%",
          height: "26%",
          background: "linear-gradient(to bottom, var(--bg-surface-2), var(--bg-surface))",
          clipPath: ridge([55, 35, 48, 28, 42, 52, 38, 60]),
        },
      ],
    },
    mid: {
      shapes: [
        // winged silhouettes crossing the moon
        {
          left: "50%",
          top: "24%",
          width: "7%",
          height: "4%",
          background: "var(--bg-deep)",
          clipPath: "polygon(0% 45%, 22% 0%, 44% 30%, 50% 22%, 56% 30%, 78% 0%, 100% 45%, 50% 60%)",
        },
        {
          left: "63%",
          top: "34%",
          width: "5%",
          height: "3%",
          background: "var(--bg-deep)",
          clipPath: "polygon(0% 45%, 22% 0%, 44% 30%, 50% 22%, 56% 30%, 78% 0%, 100% 45%, 50% 60%)",
        },
        {
          left: "38%",
          top: "40%",
          width: "4%",
          height: "2.5%",
          background: "var(--bg-deep)",
          clipPath: "polygon(0% 45%, 22% 0%, 44% 30%, 50% 22%, 56% 30%, 78% 0%, 100% 45%, 50% 60%)",
        },
        // the clutch of glowing eggs on the cavern floor
        {
          left: "16%",
          bottom: "4%",
          width: "14%",
          height: "9%",
          background: [
            `radial-gradient(5px 6px at 30% 70%, ${mix("--accent-pink", 85)} 55%, ${mix("--accent-magenta", 35)} 75%, transparent 100%)`,
            `radial-gradient(6px 7px at 52% 60%, ${mix("--accent-pink", 85)} 55%, ${mix("--accent-magenta", 35)} 75%, transparent 100%)`,
            `radial-gradient(4.5px 5.5px at 70% 75%, ${mix("--accent-pink", 85)} 55%, ${mix("--accent-magenta", 35)} 75%, transparent 100%)`,
            `radial-gradient(ellipse 60% 60% at 50% 70%, ${mix("--accent-magenta", 18)} 0%, transparent 70%)`,
          ].join(", "),
        },
      ],
    },
    near: {
      shapes: [
        // cavern mouth frame: stalactites…
        {
          left: 0,
          right: 0,
          top: 0,
          height: "30%",
          background: "var(--bg-deep)",
          clipPath: hangingRidge([55, 20, 70, 35, 85, 25, 60, 40, 75, 30, 50]),
        },
        // …left wall…
        {
          left: 0,
          top: 0,
          bottom: 0,
          width: "16%",
          background: "var(--bg-deep)",
          clipPath: "polygon(0% 0%, 100% 0%, 45% 25%, 75% 50%, 35% 75%, 60% 100%, 0% 100%)",
        },
        // …right wall…
        {
          right: 0,
          top: 0,
          bottom: 0,
          width: "16%",
          background: "var(--bg-deep)",
          clipPath: "polygon(100% 0%, 0% 0%, 55% 25%, 25% 50%, 65% 75%, 40% 100%, 100% 100%)",
        },
        // …and floor
        {
          left: 0,
          right: 0,
          bottom: 0,
          height: "12%",
          background: "var(--bg-deep)",
          clipPath: ridge([60, 30, 50, 25, 45, 55, 35]),
        },
      ],
    },
  },
};

/** Renders one layer's coded fallback inside a positioned parent. */
export function LayerFallbackArt({ art }: { art: LayerFallback }) {
  return (
    <>
      {art.base && (
        <div aria-hidden style={{ position: "absolute", inset: 0, ...art.base }} />
      )}
      {art.shapes?.map((shape, i) => (
        <div key={i} aria-hidden style={{ position: "absolute", ...shape }} />
      ))}
    </>
  );
}

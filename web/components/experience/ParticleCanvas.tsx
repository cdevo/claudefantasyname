"use client";

import { useEffect, useRef } from "react";
import { useMotionTier } from "@/lib/experience/motion-tier";

// Custom canvas particle system (experience-spec §3.1): one rAF loop, capped
// counts, pauses when off-screen or the tab is hidden. Renders nothing at all
// in the 'mobile' (0 particles) and 'static' (reduced-motion) tiers — the
// canvas is purely decorative, so absence is the fallback.
// Canvas pixels aren't CSS, so token colors are read from the computed style
// of :root at mount — the palette source of truth stays in globals.css.

export type ParticleVariant = "motes" | "fireflies" | "star-drift";

const MAX_PARTICLES = 150; // §7: ≤150 desktop / 0 mobile

type Particle = {
  x: number; // 0..1 of canvas width
  y: number; // 0..1 of canvas height
  vx: number;
  vy: number;
  size: number;
  phase: number; // twinkle/pulse offset
  speed: number; // twinkle/pulse rate
};

type VariantConfig = {
  colorVar: string;
  baseAlpha: number;
  pulseDepth: number; // how much alpha oscillates (0..1 of baseAlpha)
  drift: [number, number]; // base velocity (fraction of canvas / second)
  wander: number; // random walk strength
  sizeRange: [number, number]; // px at 1x DPR
  glow: boolean;
};

const VARIANTS: Record<ParticleVariant, VariantConfig> = {
  motes: {
    colorVar: "--highlight-pale",
    baseAlpha: 0.35,
    pulseDepth: 0.4,
    drift: [0.004, -0.012],
    wander: 0.01,
    sizeRange: [1, 2.5],
    glow: false,
  },
  fireflies: {
    colorVar: "--highlight-cyan",
    baseAlpha: 0.7,
    pulseDepth: 0.9,
    drift: [0.006, -0.004],
    wander: 0.035,
    sizeRange: [1.5, 3],
    glow: true,
  },
  "star-drift": {
    colorVar: "--highlight-pale",
    baseAlpha: 0.5,
    pulseDepth: 0.6,
    drift: [-0.003, 0.0008],
    wander: 0,
    sizeRange: [0.8, 1.8],
    glow: false,
  },
};

export function ParticleCanvas({
  variant = "motes",
  count = 120,
  className,
}: {
  variant?: ParticleVariant;
  count?: number;
  className?: string;
}) {
  const tier = useMotionTier();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (tier !== "full" || !canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const cfg = VARIANTS[variant];
    const rootStyle = getComputedStyle(document.documentElement);
    const color = rootStyle.getPropertyValue(cfg.colorVar).trim();
    const n = Math.min(Math.max(count, 0), MAX_PARTICLES);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const particles: Particle[] = Array.from({ length: n }, () => ({
      x: Math.random(),
      y: Math.random(),
      vx: cfg.drift[0] * (0.5 + Math.random()),
      vy: cfg.drift[1] * (0.5 + Math.random()),
      size: cfg.sizeRange[0] + Math.random() * (cfg.sizeRange[1] - cfg.sizeRange[0]),
      phase: Math.random() * Math.PI * 2,
      speed: 0.5 + Math.random() * 1.5,
    }));

    let raf = 0;
    let running = false;
    let inView = true;
    let last = 0;

    const resize = () => {
      const { width, height } = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const frame = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      for (const p of particles) {
        if (cfg.wander > 0) {
          p.vx += (Math.random() - 0.5) * cfg.wander * dt;
          p.vy += (Math.random() - 0.5) * cfg.wander * dt;
          // keep wanderers loosely tethered to their drift
          p.vx = p.vx * 0.99 + cfg.drift[0] * 0.01;
          p.vy = p.vy * 0.99 + cfg.drift[1] * 0.01;
        }
        p.x = (p.x + p.vx * dt + 1) % 1;
        p.y = (p.y + p.vy * dt + 1) % 1;
        p.phase += p.speed * dt;

        const pulse = 1 - cfg.pulseDepth * (0.5 + Math.sin(p.phase) * 0.5);
        ctx.globalAlpha = cfg.baseAlpha * pulse;
        ctx.fillStyle = color;
        const r = p.size * dpr;
        if (cfg.glow) {
          ctx.shadowBlur = r * 4;
          ctx.shadowColor = color;
        }
        ctx.beginPath();
        ctx.arc(p.x * w, p.y * h, r, 0, Math.PI * 2);
        ctx.fill();
        if (cfg.glow) ctx.shadowBlur = 0;
      }

      raf = requestAnimationFrame(frame);
    };

    const sync = () => {
      const shouldRun = inView && !document.hidden;
      if (shouldRun && !running) {
        running = true;
        last = performance.now();
        raf = requestAnimationFrame(frame);
      } else if (!shouldRun && running) {
        running = false;
        cancelAnimationFrame(raf);
      }
    };

    const io = new IntersectionObserver((entries) => {
      inView = entries[0]?.isIntersecting ?? true;
      sync();
    });
    io.observe(canvas);
    document.addEventListener("visibilitychange", sync);
    sync();

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, [tier, variant, count]);

  if (tier !== "full") return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className={`pointer-events-none absolute inset-0 h-full w-full ${className ?? ""}`}
    />
  );
}

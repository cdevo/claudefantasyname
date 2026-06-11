"use client";

import { useEffect, useRef, useState } from "react";
import { ParticleCanvas } from "@/components/experience/ParticleCanvas";
import { useMotionTier } from "@/lib/experience/motion-tier";

// Home hero (home-page-spec §3 + experience-spec §2.1). The locked video is
// the base layer when /realms/home/hero.mp4 exists; until then the coded
// fallback is a token-gradient night sky. Adds: foreground silhouette slot,
// particle motes, desktop-only cursor light bloom (±8px), and a single
// wordmark glow-bloom on load (after LCP). Mobile + reduced-motion get the
// static poster/gradient.

export function HomeHero({ children }: { children: React.ReactNode }) {
  const tier = useMotionTier();
  const heroRef = useRef<HTMLElement>(null);
  const bloomRef = useRef<HTMLDivElement>(null);
  const [videoOk, setVideoOk] = useState(false);

  // Cursor-follow light bloom — desktop full tier only, transform-only.
  useEffect(() => {
    if (tier !== "full") return;
    const hero = heroRef.current;
    const bloom = bloomRef.current;
    if (!hero || !bloom) return;
    const onMove = (e: MouseEvent) => {
      const rect = hero.getBoundingClientRect();
      const dx = ((e.clientX - rect.left) / rect.width - 0.5) * 16; // ±8px
      const dy = ((e.clientY - rect.top) / rect.height - 0.5) * 16;
      bloom.style.transform = `translate(${dx}px, ${dy}px)`;
    };
    hero.addEventListener("mousemove", onMove);
    return () => hero.removeEventListener("mousemove", onMove);
  }, [tier]);

  return (
    <section
      ref={heroRef}
      className="relative flex min-h-[40vh] items-center justify-center overflow-hidden md:min-h-[60vh]"
      style={{
        background:
          "linear-gradient(180deg, var(--bg-deep) 0%, var(--bg-night) 55%, #1a1f52 100%)",
      }}
    >
      {/* Hero video slot — base layer when present (desktop, motion allowed) */}
      {tier === "full" && (
        <video
          className="hero-video absolute inset-0 h-full w-full object-cover"
          style={{ opacity: videoOk ? 1 : 0 }}
          autoPlay
          muted
          playsInline
          loop
          poster="/realms/home/hero-poster.png"
          onCanPlay={() => setVideoOk(true)}
        >
          <source src="/realms/home/hero.webm" type="video/webm" />
          <source src="/realms/home/hero.mp4" type="video/mp4" />
        </video>
      )}

      {/* Coded fallback star field + cyan horizon glow */}
      <div
        aria-hidden
        className="absolute inset-0"
        style={{
          opacity: videoOk ? 0 : 1,
          background:
            "radial-gradient(ellipse 70% 45% at 50% 100%, rgba(92, 209, 255, 0.14) 0%, transparent 65%), radial-gradient(ellipse 30% 25% at 78% 88%, rgba(229, 75, 155, 0.12) 0%, transparent 70%)",
        }}
      />

      {/* Foreground silhouette slot (treeline/rooftops) — PNG upgrades later */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/realms/home/hero-foreground.png"
        alt=""
        aria-hidden
        className="pixel-art absolute inset-x-0 bottom-0 h-1/3 w-full object-cover object-top opacity-0"
        onLoad={(e) => {
          e.currentTarget.style.opacity = "1";
        }}
      />

      <ParticleCanvas variant="motes" count={120} />

      {/* Cursor light bloom */}
      <div
        ref={bloomRef}
        aria-hidden
        className="pointer-events-none absolute inset-0 transition-transform"
        style={{
          transitionDuration: "var(--duration-base)",
          background:
            "radial-gradient(ellipse 40% 35% at 50% 45%, rgba(92, 209, 255, 0.07) 0%, transparent 70%)",
        }}
      />

      {/* Readability gradient (design-tokens §11) */}
      <div
        aria-hidden
        className="absolute inset-0"
        style={{ background: "var(--hero-overlay)" }}
      />

      <div className="hero-content relative z-10 w-full">{children}</div>

      <style>{`
        @keyframes wordmark-bloom {
          0% { text-shadow: none; opacity: 0.85; }
          60% { text-shadow: 0 0 32px rgba(92, 209, 255, 0.7), var(--glow-cyan); }
          100% { text-shadow: 0 2px 8px rgba(0,0,0,0.6), var(--glow-cyan-soft); opacity: 1; }
        }
        @media (prefers-reduced-motion: no-preference) {
          .hero-content h1 { animation: wordmark-bloom 600ms var(--ease-out) 150ms backwards; }
        }
      `}</style>
    </section>
  );
}

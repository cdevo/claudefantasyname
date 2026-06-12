"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import type { ComposedName } from "@/lib/name-composition";
import { speak, speechAvailable } from "@/lib/pronunciation";

// One generated name (pages-and-generator-spec §2.2–2.3).
// The name auto-sizes: an SSR-safe clamp baseline from character count, then a
// hydration fit-pass that measures and shrinks/grows between the floor and
// ceiling. Wraps to at most two lines, breaking between parts only.

const FIT_MIN = 16;
const FIT_MAX = 28; // serif reads smaller than the old pixel face at equal px

function baselineSize(text: string): number {
  // SSR baseline: looks right before hydration, refined by the fit-pass.
  return Math.max(FIT_MIN, Math.min(FIT_MAX, Math.round(300 / Math.max(text.length, 6))));
}

export function NameCard({
  name,
  index,
  batchKey,
  pinned,
  saved,
  animate,
  onTogglePin,
  onToggleSave,
  onOpenSpotlight,
}: {
  name: ComposedName;
  index: number;
  batchKey: number;
  pinned: boolean;
  saved: boolean;
  animate: boolean;
  onTogglePin: () => void;
  onToggleSave: () => void;
  onOpenSpotlight: () => void;
}) {
  const textRef = useRef<HTMLSpanElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);
  const [canSpeak, setCanSpeak] = useState(false);

  useEffect(() => setCanSpeak(speechAvailable()), []);

  // Fit-pass: shrink from the ceiling until the text fits the card width on
  // at most two lines. Re-runs per batch and on debounced resize.
  const fit = useCallback(() => {
    const el = textRef.current;
    const card = cardRef.current;
    if (!el || !card) return;
    let size = FIT_MAX;
    el.style.fontSize = `${size}px`;
    const maxHeight = () => size * 1.2 * 2 + 2; // two lines at leading-tight
    while (
      size > FIT_MIN &&
      (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > maxHeight())
    ) {
      size -= 2;
      el.style.fontSize = `${size}px`;
    }
  }, []);

  useLayoutEffect(() => {
    fit();
  }, [fit, name.text, batchKey]);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const onResize = () => {
      clearTimeout(timer);
      timer = setTimeout(fit, 150);
    };
    window.addEventListener("resize", onResize);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("resize", onResize);
    };
  }, [fit]);

  async function copy(e: React.MouseEvent) {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(name.text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1200);
    } catch {
      // clipboard unavailable: no-op
    }
  }

  return (
    <div
      ref={cardRef}
      role="button"
      tabIndex={0}
      onClick={onOpenSpotlight}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onOpenSpotlight();
        }
      }}
      className="group relative flex cursor-pointer flex-col px-4 py-3 transition-all"
      style={{
        background: "var(--bg-surface)",
        border: `1px solid ${pinned ? "var(--border-highlight)" : "var(--border-subtle)"}`,
        borderRadius: "var(--radius-md)",
        minHeight: "6.25rem",
        transitionDuration: "var(--duration-instant)",
        animation: animate
          ? `name-appear var(--duration-base) var(--ease-out) backwards`
          : undefined,
        animationDelay: animate ? `${index * 30}ms` : undefined,
        boxShadow: pinned ? "var(--glow-cyan-soft)" : undefined,
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.background = "var(--bg-surface-2)";
        e.currentTarget.style.borderColor = "var(--border-highlight)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.background = "var(--bg-surface)";
        e.currentTarget.style.borderColor = pinned
          ? "var(--border-highlight)"
          : "var(--border-subtle)";
      }}
    >
      {/* Pin stamp (experience-spec §4.3) */}
      {pinned && (
        <span
          aria-hidden
          className="absolute right-2 top-2 font-ui text-xs"
          style={{ color: "var(--highlight-cyan)" }}
        >
          📌
        </span>
      )}

      <span
        ref={textRef}
        className="name-text block"
        style={{
          fontSize: `${baselineSize(name.text)}px`,
          lineHeight: "var(--leading-tight)",
          color: "var(--highlight-cyan)",
          textShadow: "var(--glow-cyan-soft)",
          overflowWrap: "normal",
          wordBreak: "keep-all",
        }}
      >
        {name.text}
      </span>

      <span className="mt-1 flex items-center gap-2">
        <span
          className="font-body text-sm"
          style={{ color: "var(--text-secondary)" }}
        >
          {name.pronunciation}
        </span>
        {canSpeak && name.pronunciation && (
          <button
            type="button"
            aria-label={`Hear pronunciation of ${name.text}`}
            className="cursor-pointer text-sm"
            style={{ color: "var(--text-muted)" }}
            onClick={(e) => {
              e.stopPropagation();
              speak(name.pronunciation);
            }}
          >
            🔊
          </button>
        )}
      </span>

      {/* Bottom row: meaning (hover-revealed, truncated) and actions share
          in-flow space so they can never overlap, whatever the name height. */}
      <span className="mt-auto flex items-end justify-between gap-2 pt-1">
        {/* Meaning on hover (desktop). Tap routes through the Spotlight. */}
        <span
          className="hidden min-w-0 flex-1 truncate font-body text-xs italic opacity-0 transition-opacity group-hover:opacity-100 md:block"
          style={{
            color: "var(--text-muted)",
            transitionDuration: "var(--duration-instant)",
          }}
        >
          {name.parts
            .map((p) => p.meaning)
            .filter(Boolean)
            .join(" · ")}
        </span>

        {/* Actions: hover-revealed on desktop, always visible on mobile */}
        <span
          className="flex shrink-0 gap-1 opacity-100 transition-opacity md:opacity-0 md:group-hover:opacity-100"
          style={{ transitionDuration: "var(--duration-instant)" }}
        >
        <button
          type="button"
          aria-label={copied ? "Copied" : `Copy ${name.text}`}
          className="cursor-pointer p-1 text-sm"
          style={{ color: copied ? "var(--success)" : "var(--text-muted)" }}
          onClick={copy}
        >
          {copied ? "✓" : "⧉"}
        </button>
        <button
          type="button"
          aria-label={pinned ? `Unlock ${name.text}` : `Lock ${name.text} across rerolls`}
          aria-pressed={pinned}
          className="cursor-pointer p-1 text-sm"
          style={{ color: pinned ? "var(--highlight-cyan)" : "var(--text-muted)" }}
          onClick={(e) => {
            e.stopPropagation();
            onTogglePin();
          }}
        >
          {pinned ? "🔓" : "🔒"}
        </button>
        <button
          type="button"
          aria-label={saved ? `Remove ${name.text} from Satchel` : `Save ${name.text} to Satchel`}
          aria-pressed={saved}
          className="cursor-pointer p-1 text-sm"
          style={{ color: saved ? "var(--accent-magenta-hi)" : "var(--text-muted)" }}
          onClick={(e) => {
            e.stopPropagation();
            onToggleSave();
          }}
        >
          {saved ? "♥" : "♡"}
        </button>
        </span>
      </span>
    </div>
  );
}

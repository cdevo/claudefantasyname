"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { ComposedName, ComponentType } from "@/lib/name-composition";
import {
  estimateDuration,
  speak,
  speechAvailable,
  splitSyllables,
} from "@/lib/pronunciation";
import { buildShareUrl } from "@/lib/satchel";

// The Name Spotlight (experience-spec §4.2): expanded panel with the
// pronunciation constellation — one star per syllable, pulsed in sequence in
// time with the spoken respelling. Decorative (aria-hidden); the respelling
// text remains the accessible pronunciation. Proper dialog: focus moves in,
// Esc closes, backdrop click closes.

export function NameSpotlight({
  name,
  entitySlug,
  saved,
  partLocks,
  onClose,
  onToggleSave,
  onTogglePartLock,
}: {
  name: ComposedName;
  entitySlug: string;
  saved: boolean;
  partLocks: Partial<Record<ComponentType, string>>;
  onClose: () => void;
  onToggleSave: () => void;
  onTogglePartLock: (type: ComponentType, componentId: string) => void;
}) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const [activeStar, setActiveStar] = useState(-1);
  const [copied, setCopied] = useState<"name" | "share" | null>(null);
  const [canSpeak, setCanSpeak] = useState(false);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const syllables = splitSyllables(name.pronunciation);

  useEffect(() => setCanSpeak(speechAvailable()), []);

  useEffect(() => {
    dialogRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      timersRef.current.forEach(clearTimeout);
    };
  }, [onClose]);

  function play() {
    speak(name.pronunciation);
    // Distribute the estimated utterance duration across syllables (§4.2).
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
    const per = estimateDuration(name.pronunciation) / Math.max(syllables.length, 1);
    syllables.forEach((_, i) => {
      timersRef.current.push(setTimeout(() => setActiveStar(i), i * per));
    });
    timersRef.current.push(
      setTimeout(() => setActiveStar(-1), syllables.length * per + 300),
    );
  }

  async function copyText(value: string, kind: "name" | "share") {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(kind);
      setTimeout(() => setCopied(null), 1200);
    } catch {
      // clipboard unavailable
    }
  }

  // Constellation geometry: stars spread horizontally with slight vertical
  // wander, connected by hairline strokes.
  const starX = (i: number) =>
    syllables.length === 1 ? 50 : 8 + (84 * i) / (syllables.length - 1);
  const starY = (i: number) => 30 + ((i % 3) - 1) * 12;

  return (
    <AnimatePresence>
      <motion.div
        key="backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.18 }}
        className="fixed inset-0 z-[60] flex items-center justify-center p-4"
        style={{ background: "var(--bg-overlay)" }}
        onClick={onClose}
      >
        <motion.div
          key="panel"
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label={`${name.text} — details`}
          tabIndex={-1}
          initial={{ opacity: 0, scale: 0.92, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-lg p-8 outline-none"
          style={{
            background: "var(--bg-surface)",
            border: "1px solid var(--border-default)",
            borderRadius: "var(--radius-lg)",
            boxShadow: "var(--shadow-lg), var(--glow-cyan-soft)",
          }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* The name, full glow */}
          <h2
            className="font-display text-center text-4xl"
            style={{
              color: "var(--highlight-cyan)",
              textShadow: "var(--glow-cyan)",
              lineHeight: "var(--leading-tight)",
            }}
          >
            {name.text}
          </h2>

          {/* Constellation (decorative) above the respelling */}
          <svg
            aria-hidden
            viewBox="0 0 100 60"
            className="mx-auto mt-4 block h-16 w-full max-w-xs"
          >
            {syllables.map((_, i) =>
              i < syllables.length - 1 ? (
                <line
                  key={`l${i}`}
                  x1={starX(i)}
                  y1={starY(i)}
                  x2={starX(i + 1)}
                  y2={starY(i + 1)}
                  stroke="var(--border-highlight)"
                  strokeWidth="0.4"
                />
              ) : null,
            )}
            {syllables.map((s, i) => (
              <circle
                key={`s${i}`}
                cx={starX(i)}
                cy={starY(i)}
                r={activeStar === i ? (s.stressed ? 4 : 3) : s.stressed ? 2.6 : 1.8}
                fill={
                  activeStar === i
                    ? "var(--highlight-pale)"
                    : s.stressed
                      ? "var(--highlight-cyan)"
                      : "var(--highlight-glow)"
                }
                style={{
                  transition:
                    "r var(--duration-instant) ease-out, fill var(--duration-instant) ease-out",
                  filter:
                    activeStar === i
                      ? "drop-shadow(0 0 4px var(--highlight-cyan))"
                      : undefined,
                }}
              />
            ))}
          </svg>

          <p className="mt-1 text-center">
            <span
              className="font-body text-lg"
              style={{ color: "var(--text-secondary)" }}
            >
              {name.pronunciation}
            </span>
            {canSpeak && (
              <button
                type="button"
                aria-label="Play pronunciation"
                className="ml-2 cursor-pointer"
                style={{ color: "var(--highlight-cyan)" }}
                onClick={play}
              >
                🔊
              </button>
            )}
          </p>

          {/* Part-by-part breakdown with per-part locks (composition-spec §4) */}
          <ul className="mt-6 space-y-2">
            {name.parts.map((part) => {
              const locked = partLocks[part.type] === part.component_id;
              return (
                <li
                  key={part.component_id}
                  className="flex items-center justify-between gap-3 px-3 py-2"
                  style={{
                    background: "var(--bg-night)",
                    border: `1px solid ${locked ? "var(--border-highlight)" : "var(--border-subtle)"}`,
                    borderRadius: "var(--radius-sm)",
                  }}
                >
                  <span>
                    <span className="font-display text-lg block">
                      {part.value}
                    </span>
                    <span
                      className="font-body text-xs italic"
                      style={{ color: "var(--text-muted)" }}
                    >
                      {part.type}
                      {part.meaning ? ` · ${part.meaning}` : ""}
                    </span>
                  </span>
                  <button
                    type="button"
                    aria-pressed={locked}
                    aria-label={
                      locked
                        ? `Stop building names around ${part.value}`
                        : `Build new names around ${part.value}`
                    }
                    className="cursor-pointer whitespace-nowrap px-2 py-1 font-ui text-xs tracking-wide"
                    style={{
                      color: locked ? "var(--highlight-cyan)" : "var(--text-muted)",
                      border: `1px solid ${locked ? "var(--border-highlight)" : "var(--border-default)"}`,
                      borderRadius: "var(--radius-full)",
                    }}
                    onClick={() => onTogglePartLock(part.type, part.component_id)}
                  >
                    {locked ? "📌 locked" : "lock part"}
                  </button>
                </li>
              );
            })}
          </ul>

          {/* Actions */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <SpotlightButton onClick={() => copyText(name.text, "name")}>
              {copied === "name" ? "✓ copied" : "copy"}
            </SpotlightButton>
            <SpotlightButton onClick={onToggleSave}>
              {saved ? "♥ saved" : "♡ save"}
            </SpotlightButton>
            <SpotlightButton
              onClick={() =>
                copyText(
                  `${window.location.origin}${buildShareUrl(entitySlug, [name.text])}`,
                  "share",
                )
              }
            >
              {copied === "share" ? "✓ link copied" : "share"}
            </SpotlightButton>
            <SpotlightButton onClick={onClose}>close</SpotlightButton>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

function SpotlightButton({
  children,
  onClick,
}: {
  children: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      className="cursor-pointer px-4 py-1.5 font-ui text-sm tracking-wide"
      style={{
        color: "var(--text-primary)",
        background: "var(--bg-surface-2)",
        border: "1px solid var(--border-default)",
        borderRadius: "var(--radius-md)",
      }}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

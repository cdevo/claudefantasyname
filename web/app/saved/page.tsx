"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  buildShareUrl,
  getSaved,
  removeName,
  type SavedName,
} from "@/lib/satchel";
import { speak, speechAvailable } from "@/lib/pronunciation";

// "The Satchel" (PRD §5.4, experience-spec §2.4): saved names as collected
// light-slips, grouped by entity, with copy-all, share, and remove.
// Client-rendered — the data lives in localStorage only.

export default function SavedPage() {
  const [saved, setSaved] = useState<SavedName[] | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const [canSpeak, setCanSpeak] = useState(false);
  const [leaving, setLeaving] = useState<string | null>(null);

  useEffect(() => {
    setSaved(getSaved());
    setCanSpeak(speechAvailable());
    const refresh = () => setSaved(getSaved());
    window.addEventListener("satchel:change", refresh);
    return () => window.removeEventListener("satchel:change", refresh);
  }, []);

  async function copyAll(names: SavedName[], key: string) {
    try {
      await navigator.clipboard.writeText(names.map((n) => n.text).join("\n"));
      setCopied(key);
      setTimeout(() => setCopied(null), 1200);
    } catch {
      // clipboard unavailable
    }
  }

  async function shareList(slug: string, names: SavedName[]) {
    const url = `${window.location.origin}${buildShareUrl(slug, names.map((n) => n.text))}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(`share-${slug}`);
      setTimeout(() => setCopied(null), 1200);
    } catch {
      // clipboard unavailable
    }
  }

  function remove(text: string) {
    // the slip dims and drifts off (experience §2.4)
    setLeaving(text);
    setTimeout(() => {
      removeName(text);
      setLeaving(null);
    }, 250);
  }

  const groups = new Map<string, SavedName[]>();
  for (const s of saved ?? []) {
    const list = groups.get(s.entity_slug) ?? [];
    list.push(s);
    groups.set(s.entity_slug, list);
  }

  return (
    <div className="mx-auto max-w-3xl px-6 py-16">
      <h1 className="font-display text-4xl" style={{ textShadow: "var(--glow-cyan-soft)" }}>
        The Satchel
      </h1>
      <p className="mt-2 font-body" style={{ color: "var(--text-secondary)" }}>
        Names you&apos;ve collected on your travels. They live in this browser only.
      </p>

      {saved !== null && saved.length === 0 && (
        <p className="mt-12 font-body" style={{ color: "var(--text-muted)" }}>
          The satchel is empty. Save a name from any generator — look for the ♡.
        </p>
      )}

      {[...groups.entries()].map(([slug, names]) => (
        <section key={slug} className="mt-10">
          <div className="mb-3 flex items-center gap-4">
            <h2 className="font-display text-2xl capitalize">
              {slug.replace(/-/g, " ")}
            </h2>
            <button
              type="button"
              className="cursor-pointer font-ui text-xs tracking-wide"
              style={{ color: "var(--text-link)" }}
              onClick={() => copyAll(names, slug)}
            >
              {copied === slug ? "✓ copied" : "copy all"}
            </button>
            <button
              type="button"
              className="cursor-pointer font-ui text-xs tracking-wide"
              style={{ color: "var(--text-link)" }}
              onClick={() => shareList(slug, names)}
            >
              {copied === `share-${slug}` ? "✓ link copied" : "share list"}
            </button>
          </div>
          <ul className="space-y-2">
            {names.map((n) => (
              <li
                key={n.text}
                className="flex items-center justify-between px-4 py-3 transition-all"
                style={{
                  background: "var(--bg-surface)",
                  border: "1px solid var(--border-subtle)",
                  borderRadius: "var(--radius-md)",
                  opacity: leaving === n.text ? 0 : 1,
                  transform: leaving === n.text ? "translateX(16px)" : undefined,
                  transitionDuration: "var(--duration-fast)",
                }}
              >
                <span>
                  <span
                    className="font-display block text-xl"
                    style={{ color: "var(--highlight-cyan)" }}
                  >
                    {n.text}
                  </span>
                  <span className="font-body text-sm" style={{ color: "var(--text-muted)" }}>
                    {n.pronunciation}
                    {canSpeak && n.pronunciation && (
                      <button
                        type="button"
                        aria-label={`Hear pronunciation of ${n.text}`}
                        className="ml-2 cursor-pointer"
                        onClick={() => speak(n.pronunciation)}
                      >
                        🔊
                      </button>
                    )}
                  </span>
                </span>
                <button
                  type="button"
                  aria-label={`Remove ${n.text} from the Satchel`}
                  className="cursor-pointer p-2 font-ui text-sm"
                  style={{ color: "var(--text-muted)" }}
                  onClick={() => remove(n.text)}
                >
                  ✕
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}

      <p className="mt-12">
        <Link href="/" className="font-ui text-sm" style={{ color: "var(--text-link)" }}>
          ← Back to the atlas
        </Link>
      </p>
    </div>
  );
}

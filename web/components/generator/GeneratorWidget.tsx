"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ComposedName, ComponentType } from "@/lib/name-composition";
import { isSaved, removeName, saveName } from "@/lib/satchel";
import { NameCard } from "./NameCard";
import { NameSpotlight } from "./NameSpotlight";

// The shared generator widget (pages-and-generator-spec §2). One component
// powers entity and category pages; category mode passes a `selector` node.
//
// Lock semantics (spec reconciliation): the card lock pins the whole card
// across rerolls client-side (§2.3/§4.3 "locked cards hold steady");
// the Spotlight's per-part lock sets lock_<type> on the API so new batches
// are built around that component (composition-spec §4).

export interface GeneratorEntity {
  id: string;
  slug: string;
  categorySlug: string;
  supportsGender: boolean;
  genderOptions: string[];
  lengthOptions: string[];
  childCount: number;
}

const BATCH_SIZE = 12;
const OVERFETCH = 4;

type EmptyOrError =
  | { kind: "none" }
  | { kind: "empty"; reason: string }
  | { kind: "error" };

export function GeneratorWidget({
  entity,
  initialNames,
  initialReason,
  selector,
  autoGenerate,
}: {
  entity: GeneratorEntity;
  initialNames: ComposedName[];
  initialReason?: string;
  selector?: React.ReactNode;
  autoGenerate?: boolean; // category mode: fetch on mount after entity switch
}) {
  const [batch, setBatch] = useState<ComposedName[]>(initialNames);
  const [batchKey, setBatchKey] = useState(0); // 0 = server-rendered, no ritual
  const [pinned, setPinned] = useState<ComposedName[]>([]);
  const [partLocks, setPartLocks] = useState<
    Partial<Record<ComponentType, string>>
  >({});
  const [gender, setGender] = useState("any");
  const [length, setLength] = useState("any");
  const [childMode, setChildMode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [problem, setProblem] = useState<EmptyOrError>(
    initialReason ? { kind: "empty", reason: initialReason } : { kind: "none" },
  );
  const [spotlight, setSpotlight] = useState<ComposedName | null>(null);
  const [savedTick, setSavedTick] = useState(0); // re-render on satchel change
  const [pulse, setPulse] = useState(0); // generate-button ritual ring

  const seenRef = useRef<Set<string>>(new Set(initialNames.map((n) => n.text)));
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const bump = () => setSavedTick((t) => t + 1);
    window.addEventListener("satchel:change", bump);
    return () => window.removeEventListener("satchel:change", bump);
  }, []);

  useEffect(() => {
    if (autoGenerate) void generate();
    // mount-only by design: the widget is remounted (keyed) per entity switch
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const generate = useCallback(
    async (opts?: {
      gender?: string;
      length?: string;
      childMode?: boolean;
      locks?: Partial<Record<ComponentType, string>>;
    }) => {
      // Interruptible: a re-press cancels the in-flight fetch (§4.1).
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      const g = opts?.gender ?? gender;
      const l = opts?.length ?? length;
      const child = opts?.childMode ?? childMode;
      const locks = opts?.locks ?? partLocks;

      setLoading(true);
      setPulse((p) => p + 1);

      const pinnedTexts = new Set(pinned.map((n) => n.text));
      const target = Math.max(BATCH_SIZE - pinned.length, 1);
      const collected: ComposedName[] = [];
      let emptyReason: string | null = null;

      try {
        // Over-fetch and drop seen repeats; two fetches max, then show what
        // exists — small pools exhaust honestly (composition-spec §6).
        for (let attempt = 0; attempt < 2 && collected.length < target; attempt++) {
          const params = new URLSearchParams({
            count: String(Math.min(target + OVERFETCH, 24)),
            gender: g,
            length: l,
          });
          if (child) params.set("mode", "child");
          for (const [type, id] of Object.entries(locks)) {
            if (id) params.set(`lock_${type}`, id);
          }
          const res = await fetch(`/api/names/${entity.id}?${params}`, {
            signal: controller.signal,
          });
          if (!res.ok) throw new Error(`names api ${res.status}`);
          const data: { names: ComposedName[]; reason?: string } =
            await res.json();

          if (data.reason) {
            emptyReason = data.reason;
            break;
          }
          for (const n of data.names) {
            if (
              !seenRef.current.has(n.text) &&
              !pinnedTexts.has(n.text) &&
              !collected.some((c) => c.text === n.text)
            ) {
              collected.push(n);
            }
          }
          // If the pool repeats heavily, surface unseen-but-repeated names
          // rather than nothing on the final attempt.
          if (attempt === 1 && collected.length === 0) {
            for (const n of data.names) {
              if (!pinnedTexts.has(n.text) && !collected.some((c) => c.text === n.text)) {
                collected.push(n);
              }
            }
          }
        }

        if (controller.signal.aborted) return;

        if (emptyReason && collected.length === 0) {
          setBatch([]);
          setProblem({ kind: "empty", reason: emptyReason });
        } else {
          const next = collected.slice(0, target);
          next.forEach((n) => seenRef.current.add(n.text));
          setBatch(next);
          setProblem({ kind: "none" });
          setBatchKey((k) => k + 1);
        }
      } catch (err) {
        if ((err as Error).name === "AbortError") return;
        setProblem({ kind: "error" }); // server-rendered names stay visible
      } finally {
        if (abortRef.current === controller) setLoading(false);
      }
    },
    [entity.id, gender, length, childMode, partLocks, pinned],
  );

  // Filter changes re-query and replace the batch (§2.4).
  function changeGender(value: string) {
    setGender(value);
    void generate({ gender: value });
  }
  function changeLength(value: string) {
    setLength(value);
    void generate({ length: value });
  }
  function toggleChildMode() {
    const next = !childMode;
    setChildMode(next);
    void generate({ childMode: next });
  }
  function togglePartLock(type: ComponentType, componentId: string) {
    const next = { ...partLocks };
    if (next[type] === componentId) delete next[type];
    else next[type] = componentId;
    setPartLocks(next);
    void generate({ locks: next });
  }

  function togglePin(name: ComposedName) {
    if (pinned.some((n) => n.text === name.text)) {
      // unpin: return the card to the replaceable batch
      setPinned((prev) => prev.filter((n) => n.text !== name.text));
      setBatch((prev) =>
        prev.some((n) => n.text === name.text) ? prev : [name, ...prev],
      );
    } else {
      // pin: hold the card outside the batch so rerolls can't touch it
      setPinned((prev) => [...prev, name]);
      setBatch((prev) => prev.filter((n) => n.text !== name.text));
    }
  }

  function toggleSave(name: ComposedName) {
    if (isSaved(name.text)) {
      removeName(name.text);
    } else {
      saveName({
        text: name.text,
        pronunciation: name.pronunciation,
        entity_slug: entity.slug,
      });
    }
  }

  const pinnedTexts = new Set(pinned.map((n) => n.text));
  const visible = [...pinned, ...batch.filter((n) => !pinnedTexts.has(n.text))];
  const genderPills = entity.supportsGender
    ? ["any", ...entity.genderOptions, "neutral"]
    : [];

  return (
    <section
      aria-label="Name generator"
      className="relative p-5 sm:p-8"
      style={{
        background: "var(--bg-surface)",
        border: "1px solid var(--border-default)",
        borderRadius: "var(--radius-lg)",
        boxShadow: "var(--shadow-md)",
      }}
    >
      {selector && <div className="mb-5">{selector}</div>}

      {/* Controls row: filters wrap on the left, Generate anchors right and
          sits beside them whenever there's room (full-width on mobile). */}
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-6 gap-y-3">
          {!childMode && genderPills.length > 0 && (
            <PillGroup
              label="Gender"
              options={genderPills}
              value={gender}
              onChange={changeGender}
            />
          )}
          <PillGroup
            label="Length"
            options={["any", ...entity.lengthOptions]}
            value={length}
            onChange={changeLength}
          />
          {entity.childCount > 0 && (
            <button
              type="button"
              aria-pressed={childMode}
              className="cursor-pointer px-3 py-1 font-ui text-sm tracking-wide"
              style={{
                color: childMode ? "var(--text-on-accent)" : "var(--text-secondary)",
                background: childMode ? "var(--accent-magenta)" : "transparent",
                border: "1px solid var(--border-default)",
                borderRadius: "var(--radius-full)",
              }}
              onClick={toggleChildMode}
            >
              Child name
            </button>
          )}
        </div>

        <span className="relative shrink-0">
          {/* Ritual pulse ring (experience-spec §4.1) */}
          <span
            key={pulse}
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={
              pulse > 0
                ? {
                    borderRadius: "var(--radius-md)",
                    border: "2px solid var(--accent-magenta)",
                    animation: "generate-pulse 200ms var(--ease-out) forwards",
                  }
                : undefined
            }
          />
          <button
            type="button"
            className="generate-button relative w-full cursor-pointer sm:w-auto"
            style={{
              background: "var(--accent-magenta)",
              color: "var(--text-on-accent)",
              fontFamily: "var(--font-ui)",
              letterSpacing: "var(--tracking-wide)",
              padding: "0.75rem 2rem",
              border: "none",
              borderRadius: "var(--radius-md)",
              boxShadow: "var(--shadow-md), var(--glow-magenta-soft)",
              transition: "all 200ms ease-out",
            }}
            onClick={() => void generate()}
          >
            {loading ? "Summoning…" : "Generate"}
          </button>
        </span>
      </div>

      {/* Active part locks */}
      {Object.keys(partLocks).length > 0 && (
        <p className="mb-4 font-ui text-xs" style={{ color: "var(--text-muted)" }}>
          Building around a locked part — clear it from the name’s detail view.
        </p>
      )}

      {/* Names area */}
      <div
        aria-live="polite"
        className="grid gap-3"
        style={{
          // As many columns as the viewport fits; rows follow from the batch.
          gridTemplateColumns: "repeat(auto-fill, minmax(11.5rem, 1fr))",
        }}
      >
        {visible.map((name, i) => (
          <NameCard
            key={name.text}
            name={name}
            index={i}
            batchKey={batchKey}
            animate={batchKey > 0 && !pinnedTexts.has(name.text)}
            pinned={pinnedTexts.has(name.text)}
            saved={savedTick >= 0 && isSaved(name.text)}
            onTogglePin={() => togglePin(name)}
            onToggleSave={() => toggleSave(name)}
            onOpenSpotlight={() => setSpotlight(name)}
          />
        ))}
        {loading &&
          visible.length < BATCH_SIZE &&
          Array.from({ length: BATCH_SIZE - visible.length }).map((_, i) => (
            <div
              key={`skeleton-${i}`}
              aria-hidden
              style={{
                background: "var(--bg-surface-2)",
                border: "1px solid var(--border-subtle)",
                borderRadius: "var(--radius-md)",
                minHeight: "6.25rem",
                opacity: 0.5,
              }}
            />
          ))}
      </div>

      {/* Discoverability hint for the Spotlight (operator request 2026-06-12):
          most visitors won't guess that cards open. One quiet line, no manual. */}
      {visible.length > 0 && (
        <p
          className="mt-3 text-center font-body text-xs italic"
          style={{ color: "var(--text-muted)" }}
        >
          Click any name to hear it spoken, see what each part means, and lock
          the pieces you want to keep.
        </p>
      )}

      {/* Empty / error states (§2.7) */}
      {problem.kind === "empty" && batch.length === 0 && (
        <div className="py-10 text-center">
          <p className="font-body" style={{ color: "var(--text-secondary)" }}>
            No names match those filters yet.
          </p>
          <button
            type="button"
            className="mt-3 cursor-pointer px-4 py-1.5 font-ui text-sm"
            style={{
              color: "var(--highlight-cyan)",
              border: "1px solid var(--border-highlight)",
              borderRadius: "var(--radius-md)",
            }}
            onClick={() => {
              setGender("any");
              setLength("any");
              setChildMode(false);
              setPartLocks({});
              void generate({
                gender: "any",
                length: "any",
                childMode: false,
                locks: {},
              });
            }}
          >
            Clear filters
          </button>
        </div>
      )}
      {problem.kind === "error" && (
        <div className="mt-4 text-center">
          <p className="font-body text-sm" style={{ color: "var(--error)" }}>
            The summoning fizzled — try again.
          </p>
          <button
            type="button"
            className="mt-2 cursor-pointer px-4 py-1 font-ui text-sm"
            style={{
              color: "var(--text-primary)",
              border: "1px solid var(--border-default)",
              borderRadius: "var(--radius-md)",
            }}
            onClick={() => void generate()}
          >
            Retry
          </button>
        </div>
      )}

      {/* Footer row */}
      <div className="mt-6 flex items-center justify-between">
        <button
          type="button"
          className="cursor-pointer font-ui text-sm tracking-wide"
          style={{ color: "var(--text-link)" }}
          onClick={() => void generate()}
        >
          Generate more →
        </button>
        <a
          href="/saved"
          className="font-ui text-sm tracking-wide"
          style={{ color: "var(--text-muted)" }}
        >
          View saved
        </a>
      </div>

      {spotlight && (
        <NameSpotlight
          name={spotlight}
          entitySlug={entity.slug}
          saved={isSaved(spotlight.text)}
          partLocks={partLocks}
          onClose={() => setSpotlight(null)}
          onToggleSave={() => toggleSave(spotlight)}
          onTogglePartLock={togglePartLock}
        />
      )}

      <style>{`
        @keyframes generate-pulse {
          from { opacity: 1; transform: scale(1); }
          to { opacity: 0; transform: scale(1.35); }
        }
      `}</style>
    </section>
  );
}

function PillGroup({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: string[];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <fieldset className="flex items-center gap-1.5">
      <legend className="sr-only">{label}</legend>
      <span
        aria-hidden
        className="mr-1 font-ui text-xs uppercase tracking-wider"
        style={{ color: "var(--text-muted)" }}
      >
        {label}
      </span>
      {options.map((opt) => (
        <button
          key={opt}
          type="button"
          aria-pressed={value === opt}
          className="cursor-pointer px-3 py-1 font-ui text-sm capitalize"
          style={{
            color: value === opt ? "var(--text-on-accent)" : "var(--text-secondary)",
            background: value === opt ? "var(--accent-magenta)" : "transparent",
            border: "1px solid var(--border-default)",
            borderRadius: "var(--radius-full)",
          }}
          onClick={() => onChange(opt)}
        >
          {opt}
        </button>
      ))}
    </fieldset>
  );
}

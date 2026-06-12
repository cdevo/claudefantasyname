"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { parsePattern, type ComponentType } from "@/lib/name-composition";
import { speak, speechAvailable } from "@/lib/pronunciation";

// The curation board (operations §2). Keyboard-speed review of one entity's
// component pool: j/k move · A approve · R reject (quick-tag chips) ·
// E edit pronunciation/meaning · U undo · Shift+click range select.
// Optimistic UI; all writes go through /api/admin/components.

export type ComponentStatus = "pending" | "approved" | "rejected";

export interface AdminComponent {
  id: string;
  component_type: ComponentType;
  value: string;
  gender: string | null;
  length_bucket: "short" | "medium" | "long" | null;
  pronunciation: string | null;
  meaning: string | null;
  status: ComponentStatus;
  rejection_reason: string | null;
  judge_verdict: "pass" | "fail" | null;
  judge_reason: string | null;
  reviewed_at: string | null;
}

const TYPE_ORDER: ComponentType[] = [
  "given",
  "family",
  "clan",
  "epithet",
  "title",
  "child",
];

const STATUSES: ComponentStatus[] = ["pending", "approved", "rejected"];

const REJECTION_REASONS = [
  "off-pattern",
  "too similar",
  "wrong vibe",
  "other",
] as const;

const STATUS_COLOR: Record<ComponentStatus, string> = {
  pending: "var(--warning)",
  approved: "var(--success)",
  rejected: "var(--error)",
};

type ApiBody =
  | {
      action: "set_status";
      id: string;
      status: ComponentStatus;
      rejection_reason?: string | null;
    }
  | {
      action: "bulk_status";
      ids: string[];
      status: ComponentStatus;
      rejection_reason?: string | null;
    }
  | {
      action: "update_fields";
      id: string;
      fields: { pronunciation?: string | null; meaning?: string | null };
    };

type UndoEntry =
  | {
      kind: "status";
      prev: Array<
        Pick<AdminComponent, "id" | "status" | "rejection_reason">
      >;
    }
  | {
      kind: "fields";
      id: string;
      prev: Pick<AdminComponent, "pronunciation" | "meaning">;
    };

async function postApi(body: ApiBody): Promise<AdminComponent[]> {
  const res = await fetch("/api/admin/components", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`admin api ${res.status}`);
  const data: { rows: AdminComponent[] } = await res.json();
  return data.rows;
}

function floorFor(type: ComponentType): number {
  return type === "child" ? 20 : 30;
}

export function CurationBoard({
  entity,
  initialComponents,
}: {
  entity: {
    slug: string;
    name: string;
    naming_pattern: string | null;
    publish_status: string;
  };
  initialComponents: AdminComponent[];
}) {
  const [rows, setRows] = useState<AdminComponent[]>(initialComponents);
  const [typeFilter, setTypeFilter] = useState<ComponentType | "all">("all");
  const [genderFilter, setGenderFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<ComponentStatus | "all">(
    "pending",
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());
  const [editing, setEditing] = useState<{
    id: string;
    pronunciation: string;
    meaning: string;
  } | null>(null);
  const [rejectArmed, setRejectArmed] = useState(false);
  const [log, setLog] = useState<UndoEntry[]>([]);
  const [toast, setToast] = useState<string | null>(null);
  const [canSpeak, setCanSpeak] = useState(false);

  const currentCardRef = useRef<HTMLDivElement | null>(null);
  const editInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => setCanSpeak(speechAvailable()), []);

  const visible = useMemo(
    () =>
      rows.filter((c) => {
        if (typeFilter !== "all" && c.component_type !== typeFilter) {
          return false;
        }
        if (genderFilter !== "all") {
          if (genderFilter === "neutral") {
            if (c.gender !== null) return false;
          } else if (c.gender !== genderFilter) {
            return false;
          }
        }
        if (statusFilter !== "all" && c.status !== statusFilter) return false;
        return true;
      }),
    [rows, typeFilter, genderFilter, statusFilter],
  );

  const clampedIndex =
    visible.length === 0 ? -1 : Math.min(currentIndex, visible.length - 1);
  const current = clampedIndex >= 0 ? visible[clampedIndex] : null;

  // Header data: counts per type + floor indicators.
  const patternTypes = useMemo(
    () => new Set(parsePattern(entity.naming_pattern ?? "").map((s) => s.type)),
    [entity.naming_pattern],
  );
  const typeCounts = useMemo(() => {
    const counts = new Map<
      ComponentType,
      { pending: number; approved: number; rejected: number }
    >();
    for (const c of rows) {
      const entry = counts.get(c.component_type) ?? {
        pending: 0,
        approved: 0,
        rejected: 0,
      };
      entry[c.status]++;
      counts.set(c.component_type, entry);
    }
    return counts;
  }, [rows]);
  const headerTypes = TYPE_ORDER.filter(
    (t) => patternTypes.has(t) || typeCounts.has(t),
  );
  const genders = useMemo(() => {
    const set = new Set<string>();
    let hasNeutral = false;
    for (const c of rows) {
      if (c.gender === null) hasNeutral = true;
      else set.add(c.gender);
    }
    const list = [...set].sort();
    if (hasNeutral) list.push("neutral");
    return list;
  }, [rows]);

  function showToast(message: string) {
    setToast(message);
    window.setTimeout(() => setToast(null), 2500);
  }

  function mergeRows(updated: AdminComponent[]) {
    const byId = new Map(updated.map((r) => [r.id, r]));
    setRows((prev) => prev.map((r) => byId.get(r.id) ?? r));
  }

  // --- Status writes (optimistic, undoable) ------------------------------

  const applyStatus = useCallback(
    (
      ids: string[],
      status: ComponentStatus,
      reason: string | null,
      undoable: boolean,
    ) => {
      if (ids.length === 0) return;
      const idSet = new Set(ids);
      if (undoable) {
        const snapshot = rows
          .filter((r) => idSet.has(r.id))
          .map((r) => ({
            id: r.id,
            status: r.status,
            rejection_reason: r.rejection_reason,
          }));
        setLog((l) => [...l, { kind: "status", prev: snapshot }]);
      }
      setRows((prev) =>
        prev.map((r) =>
          idSet.has(r.id)
            ? {
                ...r,
                status,
                rejection_reason: status === "rejected" ? reason : null,
                reviewed_at:
                  status === "pending" ? null : new Date().toISOString(),
              }
            : r,
        ),
      );

      const body: ApiBody =
        ids.length === 1
          ? {
              action: "set_status",
              id: ids[0],
              status,
              rejection_reason: reason,
            }
          : { action: "bulk_status", ids, status, rejection_reason: reason };
      postApi(body)
        .then(mergeRows)
        .catch(() => showToast("Save failed — press U to review, then retry."));
    },
    [rows],
  );

  const act = useCallback(
    (status: ComponentStatus, reason: string | null = null) => {
      const targets =
        selected.size > 0 ? [...selected] : current ? [current.id] : [];
      applyStatus(targets, status, reason, true);
      setSelected(new Set());
      setRejectArmed(false);
    },
    [selected, current, applyStatus],
  );

  // --- Inline edit (E / click on fields) ---------------------------------

  const startEdit = useCallback((c: AdminComponent) => {
    setRejectArmed(false);
    setEditing({
      id: c.id,
      pronunciation: c.pronunciation ?? "",
      meaning: c.meaning ?? "",
    });
  }, []);

  useEffect(() => {
    if (editing) editInputRef.current?.focus();
  }, [editing?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  function saveEdit() {
    if (!editing) return;
    const target = rows.find((r) => r.id === editing.id);
    if (!target) {
      setEditing(null);
      return;
    }
    const fields = {
      pronunciation: editing.pronunciation.trim() || null,
      meaning: editing.meaning.trim() || null,
    };
    setLog((l) => [
      ...l,
      {
        kind: "fields",
        id: target.id,
        prev: { pronunciation: target.pronunciation, meaning: target.meaning },
      },
    ]);
    setRows((prev) =>
      prev.map((r) => (r.id === target.id ? { ...r, ...fields } : r)),
    );
    setEditing(null);
    postApi({ action: "update_fields", id: target.id, fields })
      .then(mergeRows)
      .catch(() => showToast("Save failed — press U to review, then retry."));
  }

  // --- Undo ----------------------------------------------------------------

  const undo = useCallback(() => {
    const entry = log[log.length - 1];
    if (!entry) return;
    setLog((l) => l.slice(0, -1));

    if (entry.kind === "status") {
      // Restore per unique (status, reason) group; each is one API call.
      const groups = new Map<
        string,
        { status: ComponentStatus; reason: string | null; ids: string[] }
      >();
      for (const p of entry.prev) {
        const key = `${p.status}|${p.rejection_reason ?? ""}`;
        const g = groups.get(key) ?? {
          status: p.status,
          reason: p.rejection_reason,
          ids: [],
        };
        g.ids.push(p.id);
        groups.set(key, g);
      }
      const byId = new Map(entry.prev.map((p) => [p.id, p]));
      setRows((prev) =>
        prev.map((r) => {
          const p = byId.get(r.id);
          return p
            ? {
                ...r,
                status: p.status,
                rejection_reason: p.rejection_reason,
                reviewed_at:
                  p.status === "pending" ? null : new Date().toISOString(),
              }
            : r;
        }),
      );
      for (const g of groups.values()) {
        postApi(
          g.ids.length === 1
            ? {
                action: "set_status",
                id: g.ids[0],
                status: g.status,
                rejection_reason: g.reason,
              }
            : {
                action: "bulk_status",
                ids: g.ids,
                status: g.status,
                rejection_reason: g.reason,
              },
        )
          .then(mergeRows)
          .catch(() => showToast("Undo failed to save."));
      }
    } else {
      setRows((prev) =>
        prev.map((r) => (r.id === entry.id ? { ...r, ...entry.prev } : r)),
      );
      postApi({ action: "update_fields", id: entry.id, fields: entry.prev })
        .then(mergeRows)
        .catch(() => showToast("Undo failed to save."));
    }
  }, [log]);

  // --- Keyboard -------------------------------------------------------------

  const move = useCallback(
    (delta: number) => {
      setRejectArmed(false);
      setCurrentIndex(() => {
        if (visible.length === 0) return 0;
        const base = clampedIndex < 0 ? 0 : clampedIndex;
        return Math.max(0, Math.min(visible.length - 1, base + delta));
      });
    },
    [visible.length, clampedIndex],
  );

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (editing) return; // edit inputs own Enter/Esc
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target as HTMLElement;
      if (
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement ||
        target.isContentEditable
      ) {
        return;
      }

      switch (e.key) {
        case "j":
        case "ArrowDown":
          e.preventDefault();
          move(1);
          break;
        case "k":
        case "ArrowUp":
          e.preventDefault();
          move(-1);
          break;
        case "a":
        case "A":
          act("approved");
          break;
        case "r":
        case "R":
          // First press arms the reason chips; second commits untagged.
          if (rejectArmed) act("rejected");
          else if (current || selected.size > 0) setRejectArmed(true);
          break;
        case "1":
        case "2":
        case "3":
        case "4":
          if (rejectArmed) {
            act("rejected", REJECTION_REASONS[Number(e.key) - 1]);
          }
          break;
        case "e":
        case "E":
          if (current) startEdit(current);
          break;
        case "u":
        case "U":
          undo();
          break;
        case "Escape":
          setRejectArmed(false);
          setSelected(new Set());
          break;
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [editing, rejectArmed, current, selected, act, move, startEdit, undo]);

  useEffect(() => {
    currentCardRef.current?.scrollIntoView({ block: "nearest" });
  }, [clampedIndex, visible.length]);

  // --- Selection (shift+click range) ---------------------------------------

  function handleCardClick(e: React.MouseEvent, index: number) {
    if (e.shiftKey) {
      const anchor = clampedIndex < 0 ? index : clampedIndex;
      const [from, to] = anchor <= index ? [anchor, index] : [index, anchor];
      setSelected(new Set(visible.slice(from, to + 1).map((c) => c.id)));
    } else {
      setCurrentIndex(index);
      setSelected(new Set());
      setRejectArmed(false);
    }
  }

  function changeFilter(apply: () => void) {
    apply();
    setCurrentIndex(0);
    setSelected(new Set());
    setRejectArmed(false);
    setEditing(null);
  }

  // ---------------------------------------------------------------------------

  return (
    <div className="mx-auto max-w-4xl px-6 py-8">
      {/* Header: entity, per-type counts, floors */}
      <header
        className="sticky top-0 z-10 -mx-6 px-6 pb-4 pt-4"
        style={{
          background: "var(--bg-overlay)",
          backdropFilter: "blur(8px)",
          borderBottom: "1px solid var(--border-subtle)",
        }}
      >
        <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
          <Link
            href="/admin"
            className="font-ui text-xs"
            style={{ color: "var(--text-muted)" }}
          >
            ← desk
          </Link>
          <h1 className="font-display text-3xl">{entity.name}</h1>
          <span
            className="font-ui text-xs uppercase tracking-wider"
            style={{ color: "var(--text-muted)" }}
          >
            {entity.publish_status}
            {entity.naming_pattern ? ` · ${entity.naming_pattern}` : ""}
          </span>
        </div>

        <div className="mt-2 flex flex-wrap gap-x-6 gap-y-1">
          {headerTypes.map((type) => {
            const c = typeCounts.get(type) ?? {
              pending: 0,
              approved: 0,
              rejected: 0,
            };
            const floor = floorFor(type);
            const met = c.approved >= floor;
            return (
              <span key={type} className="font-ui text-sm">
                <span style={{ color: "var(--text-secondary)" }}>{type} </span>
                <span style={{ color: "var(--warning)" }}>{c.pending}</span>
                <span style={{ color: "var(--text-muted)" }}> / </span>
                <span style={{ color: "var(--success)" }}>{c.approved}</span>
                <span style={{ color: "var(--text-muted)" }}> / </span>
                <span style={{ color: "var(--error)" }}>{c.rejected}</span>{" "}
                <span
                  style={{ color: met ? "var(--success)" : "var(--error)" }}
                >
                  {met ? "✓" : "✗"} {c.approved}/{floor}
                </span>
              </span>
            );
          })}
        </div>

        {/* Filters */}
        <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-2">
          <FilterGroup
            label="Type"
            options={["all", ...headerTypes]}
            value={typeFilter}
            onChange={(v) =>
              changeFilter(() => setTypeFilter(v as ComponentType | "all"))
            }
          />
          {genders.length > 0 && (
            <FilterGroup
              label="Gender"
              options={["all", ...genders]}
              value={genderFilter}
              onChange={(v) => changeFilter(() => setGenderFilter(v))}
            />
          )}
          <FilterGroup
            label="Status"
            options={["all", ...STATUSES]}
            value={statusFilter}
            onChange={(v) =>
              changeFilter(() => setStatusFilter(v as ComponentStatus | "all"))
            }
          />
        </div>

        {/* Bulk action bar */}
        {selected.size > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <span
              className="font-ui text-sm"
              style={{ color: "var(--highlight-cyan)" }}
            >
              {selected.size} selected
            </span>
            <button
              type="button"
              className="cursor-pointer px-3 py-1 font-ui text-sm"
              style={{
                color: "var(--success)",
                border: "1px solid var(--border-default)",
                borderRadius: "var(--radius-md)",
              }}
              onClick={() => act("approved")}
            >
              Approve all
            </button>
            {!rejectArmed ? (
              <button
                type="button"
                className="cursor-pointer px-3 py-1 font-ui text-sm"
                style={{
                  color: "var(--error)",
                  border: "1px solid var(--border-default)",
                  borderRadius: "var(--radius-md)",
                }}
                onClick={() => setRejectArmed(true)}
              >
                Reject all…
              </button>
            ) : (
              <RejectChips onPick={(reason) => act("rejected", reason)} />
            )}
            <button
              type="button"
              className="cursor-pointer font-ui text-xs"
              style={{ color: "var(--text-muted)" }}
              onClick={() => {
                setSelected(new Set());
                setRejectArmed(false);
              }}
            >
              clear
            </button>
          </div>
        )}

        <p
          className="mt-2 font-ui text-xs"
          style={{ color: "var(--text-muted)" }}
        >
          j/k move · A approve · R reject (1–4 tag) · E edit · U undo (
          {log.length}) · Shift+click range
        </p>
      </header>

      {/* Component list */}
      <div className="mt-4 space-y-2">
        {visible.length === 0 && (
          <p
            className="py-12 text-center font-body"
            style={{ color: "var(--text-muted)" }}
          >
            Nothing matches these filters.
          </p>
        )}
        {visible.map((c, index) => {
          const isCurrent = index === clampedIndex;
          const isSelected = selected.has(c.id);
          const isEditing = editing?.id === c.id;
          return (
            <div
              key={c.id}
              ref={isCurrent ? currentCardRef : undefined}
              onClick={(e) => handleCardClick(e, index)}
              className="cursor-pointer select-none px-5 py-3"
              style={{
                background: isCurrent
                  ? "var(--bg-surface-2)"
                  : "var(--bg-surface)",
                border: `1px solid ${
                  isSelected
                    ? "var(--border-accent)"
                    : isCurrent
                      ? "var(--border-highlight)"
                      : "var(--border-subtle)"
                }`,
                borderRadius: "var(--radius-md)",
                boxShadow: isCurrent ? "var(--glow-cyan-soft)" : undefined,
              }}
            >
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                {/* Readable serif, not the pixel display font: curation is
                    letter-by-letter review of unfamiliar invented names. */}
                <span
                  className="font-body text-2xl"
                  style={{
                    color: "var(--highlight-cyan)",
                    textShadow: isCurrent ? "var(--glow-cyan-soft)" : undefined,
                  }}
                >
                  {c.value}
                </span>
                {canSpeak && c.pronunciation && (
                  <button
                    type="button"
                    aria-label={`Hear pronunciation of ${c.value}`}
                    className="cursor-pointer text-sm"
                    style={{ color: "var(--text-muted)" }}
                    onClick={(e) => {
                      e.stopPropagation();
                      speak(c.pronunciation ?? "");
                    }}
                  >
                    🔊
                  </button>
                )}
                <span
                  className="font-ui text-xs uppercase tracking-wider"
                  style={{ color: STATUS_COLOR[c.status] }}
                >
                  {c.status}
                  {c.rejection_reason ? ` · ${c.rejection_reason}` : ""}
                </span>
              </div>

              {/* Inline-editable pronunciation + meaning */}
              {isEditing && editing ? (
                <div
                  className="mt-2 flex flex-wrap gap-3"
                  onClick={(e) => e.stopPropagation()}
                >
                  <EditField
                    label="pronunciation"
                    value={editing.pronunciation}
                    inputRef={editInputRef}
                    onChange={(v) =>
                      setEditing((prev) =>
                        prev ? { ...prev, pronunciation: v } : prev,
                      )
                    }
                    onSave={saveEdit}
                    onCancel={() => setEditing(null)}
                  />
                  <EditField
                    label="meaning"
                    value={editing.meaning}
                    onChange={(v) =>
                      setEditing((prev) =>
                        prev ? { ...prev, meaning: v } : prev,
                      )
                    }
                    onSave={saveEdit}
                    onCancel={() => setEditing(null)}
                  />
                </div>
              ) : (
                <div className="mt-1 flex flex-wrap items-baseline gap-x-3">
                  <button
                    type="button"
                    title="Edit (E)"
                    className="cursor-text font-body text-sm"
                    style={{ color: "var(--text-secondary)" }}
                    onClick={(e) => {
                      e.stopPropagation();
                      setCurrentIndex(index);
                      startEdit(c);
                    }}
                  >
                    {c.pronunciation ?? <em>no pronunciation</em>}
                  </button>
                  <button
                    type="button"
                    title="Edit (E)"
                    className="cursor-text font-body text-sm italic"
                    style={{ color: "var(--text-secondary)" }}
                    onClick={(e) => {
                      e.stopPropagation();
                      setCurrentIndex(index);
                      startEdit(c);
                    }}
                  >
                    {c.meaning ?? <em>no meaning</em>}
                  </button>
                </div>
              )}

              <div
                className="mt-1 flex flex-wrap gap-x-4 font-ui text-xs"
                style={{ color: "var(--text-muted)" }}
              >
                <span>{c.component_type}</span>
                <span>{c.gender ?? "neutral"}</span>
                {c.length_bucket && <span>{c.length_bucket}</span>}
                {c.judge_reason && (
                  <span className="italic">judge: {c.judge_reason}</span>
                )}
              </div>

              {/* Reject quick-tag chips on the armed current card */}
              {rejectArmed && isCurrent && selected.size === 0 && (
                <div
                  className="mt-2 flex flex-wrap items-center gap-2"
                  onClick={(e) => e.stopPropagation()}
                >
                  <RejectChips onPick={(reason) => act("rejected", reason)} />
                  <span
                    className="font-ui text-xs"
                    style={{ color: "var(--text-muted)" }}
                  >
                    R again = no tag · Esc cancels
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Error toast */}
      {toast && (
        <div
          className="fixed bottom-6 left-1/2 -translate-x-1/2 px-4 py-2 font-ui text-sm"
          style={{
            background: "var(--bg-surface-2)",
            border: "1px solid var(--error)",
            borderRadius: "var(--radius-md)",
            color: "var(--error)",
            boxShadow: "var(--shadow-md)",
          }}
        >
          {toast}
        </div>
      )}
    </div>
  );
}

function FilterGroup({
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
    <fieldset className="flex flex-wrap items-center gap-1.5">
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
          className="cursor-pointer px-2.5 py-0.5 font-ui text-xs capitalize"
          style={{
            color:
              value === opt ? "var(--text-on-accent)" : "var(--text-secondary)",
            background: value === opt ? "var(--accent-magenta)" : "transparent",
            border: "1px solid var(--border-default)",
            borderRadius: "var(--radius-md)",
          }}
          onClick={() => onChange(opt)}
        >
          {opt}
        </button>
      ))}
    </fieldset>
  );
}

function RejectChips({ onPick }: { onPick: (reason: string) => void }) {
  return (
    <span className="flex flex-wrap gap-1.5">
      {REJECTION_REASONS.map((reason, i) => (
        <button
          key={reason}
          type="button"
          className="cursor-pointer px-2.5 py-0.5 font-ui text-xs"
          style={{
            color: "var(--error)",
            border: "1px solid var(--border-default)",
            borderRadius: "var(--radius-md)",
          }}
          onClick={() => onPick(reason)}
        >
          {i + 1} {reason}
        </button>
      ))}
    </span>
  );
}

function EditField({
  label,
  value,
  inputRef,
  onChange,
  onSave,
  onCancel,
}: {
  label: string;
  value: string;
  inputRef?: React.RefObject<HTMLInputElement | null>;
  onChange: (v: string) => void;
  onSave: () => void;
  onCancel: () => void;
}) {
  return (
    <label className="flex items-center gap-2 font-ui text-xs">
      <span style={{ color: "var(--text-muted)" }}>{label}</span>
      <input
        ref={inputRef}
        type="text"
        value={value}
        className="px-2 py-1 font-body text-sm"
        style={{
          background: "var(--bg-night)",
          border: "1px solid var(--border-highlight)",
          borderRadius: "var(--radius-sm)",
          color: "var(--text-primary)",
          minWidth: "14rem",
        }}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          e.stopPropagation();
          if (e.key === "Enter") {
            e.preventDefault();
            onSave();
          } else if (e.key === "Escape") {
            e.preventDefault();
            onCancel();
          }
        }}
      />
    </label>
  );
}

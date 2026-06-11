import type { SupabaseClient } from "@supabase/supabase-js";
import { normalizedSimilarity } from "./levenshtein";

// The live assembler (composition-spec.md). No LLM is ever called here.

export type ComponentType =
  | "given"
  | "family"
  | "clan"
  | "epithet"
  | "title"
  | "child";

export interface NameComponent {
  id: string;
  component_type: ComponentType;
  value: string;
  gender: string | null;
  length_bucket: "short" | "medium" | "long" | null;
  pronunciation: string | null;
  meaning: string | null;
}

export interface PatternSlot {
  type: ComponentType;
  optional: boolean;
}

export interface ComposedPart {
  component_id: string;
  type: ComponentType;
  value: string;
  pronunciation: string | null;
  meaning: string | null;
}

export interface ComposedName {
  text: string;
  pronunciation: string;
  parts: ComposedPart[];
}

export interface ComposeOptions {
  count: number;
  gender?: string; // "any" or absent = mix; neutral (null) components valid for every gender
  length?: string; // "any" or absent = all buckets
  mode?: "default" | "child";
  locks?: Partial<Record<ComponentType, string>>; // component id per locked type
  rng?: () => number; // injectable for deterministic tests
  statuses?: string[]; // preview route passes ["approved","pending"]; default approved-only
}

export type ComposeResult =
  | { names: ComposedName[] }
  | { names: []; reason: string };

const SIMILARITY_THRESHOLD = 0.7;
const PREFIX_LEN = 4;
const SLOT_RETRIES = 12;
const NAME_RETRIES = 12;
const OPTIONAL_PROBABILITY = 0.5;

export function parsePattern(pattern: string): PatternSlot[] {
  const slots: PatternSlot[] = [];
  const re = /\{([a-z]+)(\?)?\}/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(pattern)) !== null) {
    slots.push({ type: m[1] as ComponentType, optional: m[2] === "?" });
  }
  return slots;
}

function matchesFilters(
  c: NameComponent,
  gender?: string,
  length?: string,
): boolean {
  if (gender && gender !== "any" && c.gender !== null && c.gender !== gender) {
    return false;
  }
  if (length && length !== "any" && c.length_bucket !== length) {
    return false;
  }
  return true;
}

function tooSimilar(candidate: string, chosen: string[]): boolean {
  const candLower = candidate.toLowerCase();
  return chosen.some((prev) => {
    const prevLower = prev.toLowerCase();
    if (
      candLower.slice(0, PREFIX_LEN) === prevLower.slice(0, PREFIX_LEN) &&
      candLower.length >= PREFIX_LEN &&
      prevLower.length >= PREFIX_LEN
    ) {
      return true;
    }
    return normalizedSimilarity(candidate, prev) >= SIMILARITY_THRESHOLD;
  });
}

function renderText(pattern: string, parts: Map<ComponentType, ComposedPart>): string {
  return pattern
    .replace(/\{([a-z]+)\??\}/g, (_, type: ComponentType) => {
      return parts.get(type)?.value ?? "";
    })
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Pure composition core. `pools` holds the FULL approved pool per type
 * (unfiltered); gender/length filters apply here so locks can be validated
 * against the full approved set (composition-spec §4).
 */
export function composeNames(
  pattern: string,
  pools: Partial<Record<ComponentType, NameComponent[]>>,
  opts: ComposeOptions,
): ComposeResult {
  const rng = opts.rng ?? Math.random;
  const isChild = opts.mode === "child";
  // Child mode is a convention, not config (§5); gender is ignored.
  const effectivePattern = isChild ? "{child}" : pattern;
  const gender = isChild ? "any" : opts.gender;
  const slots = parsePattern(effectivePattern);

  if (slots.length === 0) {
    return { names: [], reason: "invalid_pattern" };
  }

  // Validate locks against full approved pools; invalid locks are ignored (§4).
  const locks = new Map<ComponentType, NameComponent>();
  for (const [type, id] of Object.entries(opts.locks ?? {})) {
    const found = pools[type as ComponentType]?.find((c) => c.id === id);
    if (found) locks.set(type as ComponentType, found);
  }

  // Build filtered sampling pools per slot type.
  const filtered = new Map<ComponentType, NameComponent[]>();
  for (const slot of slots) {
    const pool = (pools[slot.type] ?? []).filter((c) =>
      matchesFilters(c, gender, opts.length),
    );
    filtered.set(slot.type, pool);
    if (pool.length === 0 && !slot.optional && !locks.has(slot.type)) {
      return { names: [], reason: `no_components_for_${slot.type}` };
    }
  }

  const chosenPerType = new Map<ComponentType, string[]>();
  const seenTexts = new Set<string>();
  const names: ComposedName[] = [];

  for (let n = 0; n < opts.count; n++) {
    let composed: ComposedName | null = null;

    for (let attempt = 0; attempt < NAME_RETRIES && !composed; attempt++) {
      const parts = new Map<ComponentType, ComposedPart>();

      for (const slot of slots) {
        const locked = locks.get(slot.type);
        if (locked) {
          parts.set(slot.type, toPart(locked));
          continue;
        }
        if (slot.optional && rng() >= OPTIONAL_PROBABILITY) continue;

        const pool = filtered.get(slot.type)!;
        if (pool.length === 0) continue; // optional with empty pool: omitted

        const already = chosenPerType.get(slot.type) ?? [];
        let candidate = pool[Math.floor(rng() * pool.length)];
        for (
          let retry = 0;
          retry < SLOT_RETRIES && tooSimilar(candidate.value, already);
          retry++
        ) {
          candidate = pool[Math.floor(rng() * pool.length)];
        }
        // After retry cap, accept the last candidate (graceful degradation, §3)
        parts.set(slot.type, toPart(candidate));
      }

      if (parts.size === 0) continue;

      const text = renderText(effectivePattern, parts);
      if (!text || seenTexts.has(text)) continue; // duplicate composed name: retry

      composed = {
        text,
        pronunciation: [...parts.values()]
          .map((p) => p.pronunciation)
          .filter(Boolean)
          .join(" "),
        parts: [...parts.values()],
      };
    }

    if (!composed) continue; // pool exhausted honestly: fewer names beat loops

    seenTexts.add(composed.text);
    for (const part of composed.parts) {
      if (locks.has(part.type)) continue; // diversity applies to unlocked slots only
      const arr = chosenPerType.get(part.type) ?? [];
      arr.push(part.value);
      chosenPerType.set(part.type, arr);
    }
    names.push(composed);
  }

  return { names };
}

function toPart(c: NameComponent): ComposedPart {
  return {
    component_id: c.id,
    type: c.component_type,
    value: c.value,
    pronunciation: c.pronunciation,
    meaning: c.meaning,
  };
}

/**
 * Data access + composition for one entity. Works with the anon client
 * (public route — RLS guarantees approved/published only) or the
 * service-role client (preview route), per composition-spec §7.
 */
export async function getNamesForEntity(
  supabase: SupabaseClient,
  entity: { id: string; naming_pattern: string | null },
  opts: ComposeOptions,
): Promise<ComposeResult> {
  const slots = parsePattern(
    opts.mode === "child" ? "{child}" : (entity.naming_pattern ?? ""),
  );
  if (slots.length === 0) return { names: [], reason: "invalid_pattern" };

  const types = [...new Set(slots.map((s) => s.type))];
  if (opts.locks) {
    for (const t of Object.keys(opts.locks)) {
      if (!types.includes(t as ComponentType)) delete opts.locks[t as ComponentType];
    }
  }

  const { data, error } = await supabase
    .from("name_components")
    .select("id, component_type, value, gender, length_bucket, pronunciation, meaning")
    .eq("entity_id", entity.id)
    .in("status", opts.statuses ?? ["approved"])
    .in("component_type", types);

  if (error) throw error;

  const pools: Partial<Record<ComponentType, NameComponent[]>> = {};
  for (const row of (data ?? []) as NameComponent[]) {
    (pools[row.component_type] ??= []).push(row);
  }

  return composeNames(entity.naming_pattern ?? "", pools, opts);
}

import { levenshtein } from "./levenshtein.js";

// Deterministic candidate validation (agent-spec §4.1) — cheapest checks
// first, run before any judge call. Pure and unit-tested.

export interface Candidate {
  value: string;
  gender: string | null;
  length_bucket: "short" | "medium" | "long";
  pronunciation: string;
  meaning: string;
}

// Data-driven hard rules emitted by the config phase (e.g. the drow L-taboo).
export interface HardRules {
  banned_letters?: string[]; // case-insensitive single letters
  banned_substrings?: string[];
  max_apostrophes?: number;
  min_letters?: number;
  max_letters?: number;
}

export interface RejectReason {
  rule: string;
  detail: string;
}

const VALUE_CHARSET = /^[\p{L}][\p{L}' -]*$/u;

export function letterCount(value: string): number {
  return (value.match(/\p{L}/gu) ?? []).length;
}

// Length bucket defaults (agent-spec §3): short ≤5, medium 6-9, long ≥10.
export function expectedBucket(value: string): "short" | "medium" | "long" {
  const letters = letterCount(value);
  if (letters <= 5) return "short";
  if (letters <= 9) return "medium";
  return "long";
}

function estimateSyllables(value: string): number {
  const groups = value.toLowerCase().match(/[aeiouyàéíóúäëïöü]+/g);
  return Math.max(groups?.length ?? 1, 1);
}

export function validateCandidate(
  candidate: Candidate,
  opts: {
    canonical: Set<string>; // lowercased full canonical list (transient artifact)
    existingValues: string[]; // current pool for this entity+type
    rules?: HardRules;
  },
): RejectReason | null {
  const value = candidate.value?.trim() ?? "";
  const rules = opts.rules ?? {};

  // -- shape / charset --
  if (!value || !candidate.pronunciation || !candidate.meaning) {
    return { rule: "missing_fields", detail: "value, pronunciation and meaning are required" };
  }
  if (!VALUE_CHARSET.test(value)) {
    return { rule: "charset", detail: `"${value}" contains disallowed characters` };
  }

  const letters = letterCount(value);
  const minLetters = rules.min_letters ?? 2;
  const maxLetters = rules.max_letters ?? 24;
  if (letters < minLetters || letters > maxLetters) {
    return { rule: "length_bounds", detail: `${letters} letters (allowed ${minLetters}-${maxLetters})` };
  }

  // -- entity hard rules --
  for (const letter of rules.banned_letters ?? []) {
    if (value.toLowerCase().includes(letter.toLowerCase())) {
      return { rule: "banned_letter", detail: `contains banned letter "${letter}"` };
    }
  }
  for (const sub of rules.banned_substrings ?? []) {
    if (value.toLowerCase().includes(sub.toLowerCase())) {
      return { rule: "banned_substring", detail: `contains banned sequence "${sub}"` };
    }
  }
  const apostrophes = (value.match(/'/g) ?? []).length;
  if (apostrophes > (rules.max_apostrophes ?? 1)) {
    return { rule: "apostrophes", detail: `${apostrophes} apostrophes (max ${rules.max_apostrophes ?? 1})` };
  }

  // -- bucket sanity: reject only the short↔long contradiction --
  const expected = expectedBucket(value);
  if (
    (expected === "short" && candidate.length_bucket === "long") ||
    (expected === "long" && candidate.length_bucket === "short")
  ) {
    return {
      rule: "bucket_sanity",
      detail: `${letters} letters reads "${expected}" but bucket is "${candidate.length_bucket}"`,
    };
  }

  // -- canonical exact match (copyright hygiene rule 3) --
  if (opts.canonical.has(value.toLowerCase())) {
    return { rule: "canonical_match", detail: `"${value}" is a canonical name` };
  }

  // -- Levenshtein dedup vs the existing pool --
  for (const existing of opts.existingValues) {
    if (levenshtein(value.toLowerCase(), existing.toLowerCase()) <= 2) {
      return { rule: "near_duplicate", detail: `too close to existing "${existing}"` };
    }
  }

  // -- pronunciation sanity --
  const pron = candidate.pronunciation.trim();
  if (!/^[a-zA-Z-]+( [a-zA-Z-]+)*$/.test(pron)) {
    return { rule: "pronunciation_charset", detail: `"${pron}" has invalid characters` };
  }
  const syllableParts = pron.split(/[\s-]+/).filter(Boolean);
  const hasStress = syllableParts.some((s) => s === s.toUpperCase() && /[A-Z]/.test(s));
  if (!hasStress) {
    return { rule: "pronunciation_stress", detail: "no CAPS stressed syllable" };
  }
  // Spec: hyphen count within ±1 of estimated syllables (agent-spec §4.1).
  const estimated = estimateSyllables(value);
  if (Math.abs(syllableParts.length - estimated) > 1) {
    return {
      rule: "pronunciation_syllables",
      detail: `${syllableParts.length} respelling syllables vs ~${estimated} estimated`,
    };
  }

  return null;
}

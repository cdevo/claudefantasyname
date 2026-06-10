import { describe, expect, it } from "vitest";
import { levenshtein, normalizedSimilarity } from "./levenshtein";
import {
  composeNames,
  parsePattern,
  type NameComponent,
  type ComponentType,
} from "./name-composition";

// Deterministic RNG (mulberry32) so sampling tests are reproducible.
function seededRng(seed: number): () => number {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

let idCounter = 0;
function comp(
  type: ComponentType,
  value: string,
  overrides: Partial<NameComponent> = {},
): NameComponent {
  return {
    id: `c-${++idCounter}`,
    component_type: type,
    value,
    gender: null,
    length_bucket: "medium",
    pronunciation: value.toUpperCase(),
    meaning: `meaning of ${value}`,
    ...overrides,
  };
}

// Distinct-prefix value sets so the diversity check doesn't interfere
// with tests that aren't about diversity.
const GIVENS = ["Aelin", "Borth", "Cyra", "Dovak", "Erish", "Fenn", "Gola", "Hyrm"];
const FAMILIES = ["Imril", "Joska", "Kyrn", "Lavel", "Moth", "Nyra", "Ophel", "Pyrr"];

function givenPool(genders: (string | null)[] = [null]) {
  return GIVENS.map((v, i) =>
    comp("given", v, { gender: genders[i % genders.length] }),
  );
}

function familyPool() {
  return FAMILIES.map((v) => comp("family", v));
}

describe("parsePattern", () => {
  it("parses required and optional slots", () => {
    expect(parsePattern("{given} {family}")).toEqual([
      { type: "given", optional: false },
      { type: "family", optional: false },
    ]);
    expect(parsePattern("{given} {epithet?}")).toEqual([
      { type: "given", optional: false },
      { type: "epithet", optional: true },
    ]);
  });
});

describe("levenshtein", () => {
  it("computes edit distance", () => {
    expect(levenshtein("kitten", "sitting")).toBe(3);
    expect(levenshtein("", "abc")).toBe(3);
    expect(levenshtein("same", "same")).toBe(0);
  });

  it("normalized similarity is case-insensitive", () => {
    expect(normalizedSimilarity("Aelindra", "aelindra")).toBe(1);
    expect(normalizedSimilarity("abcd", "wxyz")).toBe(0);
  });
});

describe("gender filter", () => {
  it("includes neutral components for every requested gender", () => {
    const pools = {
      given: [
        comp("given", "Aelin", { gender: "female" }),
        comp("given", "Borth", { gender: "male" }),
        comp("given", "Cyra", { gender: null }),
      ],
    };
    const result = composeNames("{given}", pools, {
      count: 24,
      gender: "female",
      rng: seededRng(1),
    });
    const values = new Set(result.names.map((n) => n.text));
    expect(values.has("Borth")).toBe(false);
    expect(values.has("Aelin")).toBe(true);
    expect(values.has("Cyra")).toBe(true); // neutral valid for every gender
  });

  it('mixes all genders for "any"', () => {
    const pools = {
      given: [
        comp("given", "Aelin", { gender: "female" }),
        comp("given", "Borth", { gender: "male" }),
      ],
    };
    const result = composeNames("{given}", pools, {
      count: 24,
      gender: "any",
      rng: seededRng(2),
    });
    const values = new Set(result.names.map((n) => n.text));
    expect(values.has("Aelin")).toBe(true);
    expect(values.has("Borth")).toBe(true);
  });
});

describe("length filter", () => {
  it("filters on the stored bucket", () => {
    const pools = {
      given: [
        comp("given", "Bo", { length_bucket: "short" }),
        comp("given", "Aelindrathiel", { length_bucket: "long" }),
      ],
    };
    const result = composeNames("{given}", pools, {
      count: 8,
      length: "short",
      rng: seededRng(3),
    });
    expect(result.names.length).toBeGreaterThan(0);
    expect(result.names.every((n) => n.text === "Bo")).toBe(true);
  });
});

describe("optional types", () => {
  it("includes optional slots roughly half the time", () => {
    const pools = {
      given: givenPool(),
      epithet: [comp("epithet", "the Cinderwing")],
    };
    // Large sample across fresh batches to measure inclusion rate
    let withEpithet = 0;
    const total = 200;
    const rng = seededRng(4);
    for (let i = 0; i < total / 8; i++) {
      const result = composeNames("{given} {epithet?}", pools, {
        count: 8,
        rng,
      });
      withEpithet += result.names.filter((n) =>
        n.text.includes("Cinderwing"),
      ).length;
    }
    const rate = withEpithet / total;
    expect(rate).toBeGreaterThan(0.35);
    expect(rate).toBeLessThan(0.65);
  });

  it("omits optional types with empty pools instead of failing", () => {
    const pools = { given: givenPool(), epithet: [] };
    const result = composeNames("{given} {epithet?}", pools, {
      count: 4,
      rng: seededRng(5),
    });
    expect(result.names.length).toBeGreaterThan(0);
    expect("reason" in result).toBe(false);
  });
});

describe("locks", () => {
  it("substitutes the locked component into every name", () => {
    const locked = comp("given", "Vornaxis");
    const pools = { given: [locked, ...givenPool()], family: familyPool() };
    const result = composeNames("{given} {family}", pools, {
      count: 6,
      locks: { given: locked.id },
      rng: seededRng(6),
    });
    expect(result.names.length).toBeGreaterThan(0);
    expect(result.names.every((n) => n.text.startsWith("Vornaxis "))).toBe(true);
    // family slots still vary
    const families = new Set(result.names.map((n) => n.parts.at(-1)!.value));
    expect(families.size).toBeGreaterThan(1);
  });

  it("ignores an invalid lock id and samples normally", () => {
    const pools = { given: givenPool() };
    const result = composeNames("{given}", pools, {
      count: 6,
      locks: { given: "not-a-real-id" },
      rng: seededRng(7),
    });
    expect(result.names.length).toBeGreaterThan(0);
    const values = new Set(result.names.map((n) => n.text));
    expect(values.size).toBeGreaterThan(1);
  });

  it("locked component bypasses gender/length filters (validated against approved set only)", () => {
    const locked = comp("given", "Vornaxis", { gender: "male" });
    const pools = { given: [locked, ...givenPool()] };
    const result = composeNames("{given}", pools, {
      count: 3,
      gender: "female",
      locks: { given: locked.id },
      rng: seededRng(8),
    });
    // Single fully-locked slot: exactly one unique composed name survives
    // dedup, and it is the locked value despite failing the gender filter.
    expect(result.names.map((n) => n.text)).toEqual(["Vornaxis"]);
  });
});

describe("diversity", () => {
  it("rejects near-duplicates within a batch", () => {
    const pools = {
      given: [
        comp("given", "Aelindra"),
        comp("given", "Aelindro"), // sim > 0.7 AND shared prefix
        comp("given", "Borthak"),
        comp("given", "Cyrandel"),
        comp("given", "Dovakar"),
      ],
    };
    const result = composeNames("{given}", pools, {
      count: 3,
      rng: seededRng(9),
    });
    const values = result.names.map((n) => n.text);
    expect(values).not.toEqual(
      expect.arrayContaining(["Aelindra", "Aelindro"]),
    );
  });

  it("accepts the last candidate after the retry cap on tiny similar pools", () => {
    // Pool of two similar names: second name must still compose (graceful degradation)
    const pools = {
      given: [comp("given", "Aelindra"), comp("given", "Aelindro")],
      family: familyPool(),
    };
    const result = composeNames("{given} {family}", pools, {
      count: 4,
      rng: seededRng(10),
    });
    expect(result.names.length).toBeGreaterThanOrEqual(2);
  });
});

describe("child mode", () => {
  it("swaps the pattern to {child} and ignores gender", () => {
    const pools = {
      given: givenPool(),
      family: familyPool(),
      child: [
        comp("child", "Pip", { gender: "male" }),
        comp("child", "Nib", { gender: "female" }),
      ],
    };
    const result = composeNames("{given} {family}", pools, {
      count: 12,
      mode: "child",
      gender: "female", // must be ignored
      rng: seededRng(11),
    });
    const values = new Set(result.names.map((n) => n.text));
    expect(values.has("Pip")).toBe(true);
    expect(values.has("Nib")).toBe(true);
    expect([...values].every((v) => ["Pip", "Nib"].includes(v))).toBe(true);
  });
});

describe("empty pools", () => {
  it("returns names: [] with a reason for an empty required pool", () => {
    const pools = { given: givenPool(), family: [] };
    const result = composeNames("{given} {family}", pools, {
      count: 12,
      rng: seededRng(12),
    });
    expect(result.names).toEqual([]);
    expect("reason" in result && result.reason).toBe(
      "no_components_for_family",
    );
  });

  it("treats a filtered-to-empty pool the same", () => {
    const pools = {
      given: [comp("given", "Aelin", { gender: "male" })],
    };
    const result = composeNames("{given}", pools, {
      count: 12,
      gender: "female",
      rng: seededRng(13),
    });
    expect(result.names).toEqual([]);
    expect("reason" in result).toBe(true);
  });
});

describe("composed output", () => {
  it("joins part respellings with spaces and carries ids/meanings", () => {
    const g = comp("given", "Aelindra", { pronunciation: "ay-LIN-druh" });
    const f = comp("family", "Galanwen", { pronunciation: "GAL-an-wen" });
    const result = composeNames(
      "{given} {family}",
      { given: [g], family: [f] },
      { count: 1, rng: seededRng(14) },
    );
    expect(result.names).toHaveLength(1);
    const name = result.names[0];
    expect(name.text).toBe("Aelindra Galanwen");
    expect(name.pronunciation).toBe("ay-LIN-druh GAL-an-wen");
    expect(name.parts.map((p) => p.component_id)).toEqual([g.id, f.id]);
    expect(name.parts[0].meaning).toBe("meaning of Aelindra");
  });

  it("never emits duplicate composed names in a batch", () => {
    const pools = { given: [comp("given", "Aelin"), comp("given", "Borth")] };
    const result = composeNames("{given}", pools, {
      count: 12,
      rng: seededRng(15),
    });
    const values = result.names.map((n) => n.text);
    expect(new Set(values).size).toBe(values.length);
  });
});

import { describe, expect, it } from "vitest";
import {
  expectedBucket,
  validateCandidate,
  type Candidate,
} from "../src/validators.js";
import { parseJudgeResponse } from "../src/judge.js";

function candidate(overrides: Partial<Candidate> = {}): Candidate {
  return {
    value: "Aelindra",
    gender: "female",
    length_bucket: "medium",
    pronunciation: "ay-LIN-druh",
    meaning: "starlight-born",
    ...overrides,
  };
}

const baseOpts = { canonical: new Set<string>(), existingValues: [] as string[] };

describe("validateCandidate", () => {
  it("passes a well-formed candidate", () => {
    expect(validateCandidate(candidate(), baseOpts)).toBeNull();
  });

  it("rejects missing pronunciation/meaning (required at generation)", () => {
    expect(validateCandidate(candidate({ pronunciation: "" }), baseOpts)?.rule).toBe("missing_fields");
    expect(validateCandidate(candidate({ meaning: "" }), baseOpts)?.rule).toBe("missing_fields");
  });

  it("rejects canonical exact matches case-insensitively", () => {
    const result = validateCandidate(candidate({ value: "Drizzt" }), {
      ...baseOpts,
      canonical: new Set(["drizzt"]),
    });
    expect(result?.rule).toBe("canonical_match");
  });

  it("rejects Levenshtein near-duplicates (distance ≤2)", () => {
    const result = validateCandidate(candidate({ value: "Aelindro" }), {
      ...baseOpts,
      existingValues: ["Aelindra"],
    });
    expect(result?.rule).toBe("near_duplicate");
    // distance 3+ passes
    expect(
      validateCandidate(candidate({ value: "Belmorath", pronunciation: "bel-MOR-ath" }), {
        ...baseOpts,
        existingValues: ["Aelindra"],
      }),
    ).toBeNull();
  });

  it("enforces entity hard rules (the drow L-taboo as data)", () => {
    const result = validateCandidate(candidate({ value: "Lolthar", pronunciation: "LOL-thar" }), {
      ...baseOpts,
      rules: { banned_letters: ["l"] },
    });
    expect(result?.rule).toBe("banned_letter");
  });

  it("rejects apostrophe abuse", () => {
    const result = validateCandidate(
      candidate({ value: "T'hael'andra", pronunciation: "tay-LAN-drah" }),
      { ...baseOpts, rules: { max_apostrophes: 1 } },
    );
    expect(result?.rule).toBe("apostrophes");
  });

  it("rejects short↔long bucket contradictions only", () => {
    expect(
      validateCandidate(candidate({ value: "Nys", length_bucket: "long", pronunciation: "NISS" }), baseOpts)?.rule,
    ).toBe("bucket_sanity");
    // adjacent disagreement tolerated (medium-letter name bucketed long)
    expect(
      validateCandidate(
        candidate({ value: "Aelindra", length_bucket: "long" }),
        baseOpts,
      ),
    ).toBeNull();
  });

  it("pronunciation sanity: stress + charset + syllable count", () => {
    expect(
      validateCandidate(candidate({ pronunciation: "ay-lin-druh" }), baseOpts)?.rule,
    ).toBe("pronunciation_stress");
    expect(
      validateCandidate(candidate({ pronunciation: "ay-LIN-druh!" }), baseOpts)?.rule,
    ).toBe("pronunciation_charset");
    expect(
      validateCandidate(candidate({ pronunciation: "AY" }), baseOpts)?.rule,
    ).toBe("pronunciation_syllables");
  });

  it("rejects consonant gibberish via charset/pronunciation pipeline", () => {
    const result = validateCandidate(
      candidate({ value: "Xzqqthrn", pronunciation: "XZQ-thrn", length_bucket: "medium" }),
      baseOpts,
    );
    // 1 vowel-group estimate vs 2 respelling parts is fine; gibberish is the
    // judge's call per judge-prompt §2 — deterministic layer lets it through.
    expect(result).toBeNull();
  });
});

describe("expectedBucket", () => {
  it("uses the agent-spec §3 letter defaults", () => {
    expect(expectedBucket("Nys")).toBe("short");
    expect(expectedBucket("Aelindra")).toBe("medium");
    expect(expectedBucket("Quenmirathiel")).toBe("long");
  });
});

describe("parseJudgeResponse", () => {
  it("parses clean verdicts", () => {
    expect(parseJudgeResponse('{"verdict":"pass","reason":"fits"}')).toEqual({
      verdict: "pass",
      reason: "fits",
    });
    expect(parseJudgeResponse('{"verdict":"fail","reason":"L-taboo"}').verdict).toBe("fail");
  });

  it("strips preamble defensively", () => {
    const result = parseJudgeResponse(
      'Sure, here is my verdict:\n{"verdict":"pass","reason":"plausible"}',
    );
    expect(result.verdict).toBe("pass");
    expect(result.parseFailed).toBeUndefined();
  });

  it("defaults to pass and flags on garbage (default-to-pass philosophy)", () => {
    const garbage = parseJudgeResponse("I cannot decide.");
    expect(garbage.verdict).toBe("pass");
    expect(garbage.parseFailed).toBe(true);

    const badVerdict = parseJudgeResponse('{"verdict":"maybe","reason":"hmm"}');
    expect(badVerdict.verdict).toBe("pass");
    expect(badVerdict.parseFailed).toBe(true);
  });
});

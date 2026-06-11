import type Anthropic from "@anthropic-ai/sdk";
import { costUsd, MODELS, type UsageLike } from "./pricing.js";

// The judge (judge-prompt.md): binary pass/fail on the NAME ONLY, as a
// separate claude-sonnet-4-6 call with a cached prefix — never a turn in
// the generation conversation. Default-to-pass philosophy throughout.

export interface JudgeVerdict {
  verdict: "pass" | "fail";
  reason: string;
  parseFailed?: boolean;
}

// §8: strip preamble defensively; on parse failure default to pass and flag.
export function parseJudgeResponse(raw: string): JudgeVerdict {
  try {
    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error("no JSON");
    const parsed = JSON.parse(jsonMatch[0]) as { verdict?: string; reason?: string };
    if (parsed.verdict !== "pass" && parsed.verdict !== "fail") {
      throw new Error(`invalid verdict: ${parsed.verdict}`);
    }
    if (typeof parsed.reason !== "string") throw new Error("missing reason");
    return { verdict: parsed.verdict, reason: parsed.reason };
  } catch {
    return {
      verdict: "pass",
      reason: "judge response unparseable; defaulted to pass for human review",
      parseFailed: true,
    };
  }
}

// The stable prefix (judge-prompt §2 + §7): instructions, entity, type, brief,
// canonical examples (≤8 per type, agent-spec §6), HOW TO JUDGE, OUTPUT.
export function buildJudgePrefix(opts: {
  entityName: string;
  categoryName: string;
  componentType: string;
  namingGuide: string;
  canonicalExamples: string[]; // already capped at 8 by the caller
}): string {
  return `You are evaluating fantasy name components for a name generator website.
Answer one question: does this candidate belong in the pool? Pass or fail.

## ENTITY: ${opts.entityName} — ${opts.categoryName}

## COMPONENT TYPE: ${opts.componentType}

(The candidate is being evaluated as a ${opts.componentType} component — e.g.,
a given name, family name, clan name, epithet, title, or child name.)

## NAMING GUIDE (the primary authority)

${opts.namingGuide}

This guide describes the patterns, conventions, and variations that
define authentic names for this entity. It is your primary source of
truth. The canonical examples below illustrate what the guide describes
in practice — use them to ground your judgment, not as a checklist.

## CANONICAL EXAMPLES (illustrating the guide)

${opts.canonicalExamples.slice(0, 8).join(", ") || "(none available)"}

## HOW TO JUDGE

Read the candidate against the guide first. Ask: does this candidate
fit the patterns and conventions the guide describes? Use the canonical
examples to check your read — if the candidate feels like it could sit
among them naturally, that supports pass.

The guide may describe multiple variations or traditions within one
entity. A candidate only needs to fit one of them to pass, not all.

Default to pass when the candidate plausibly fits. Fail only when:

- It's a real-world contemporary name (Kevin, Brian, Sarah, Jennifer, etc.)
- It's a canonical character name copied directly (literally "Drizzt")
- It violates an explicit prohibition stated in the guide
- It clearly belongs to a different naming tradition than this entity
- It's a near-duplicate of an existing approved component for this entity
- It's pure consonant gibberish with no vowel structure at all

Being unsure is not a failure mode. If the candidate plausibly fits
the guide, pass it. The human reviewer will catch what slips through.

## OUTPUT

Respond with valid JSON only, no preamble:

{
  "verdict": "pass" | "fail",
  "reason": "<one sentence explaining the verdict>"
}`;
}

export interface JudgeCallResult extends JudgeVerdict {
  costUsd: number;
  usage: UsageLike;
}

export async function judgeCandidate(
  client: Anthropic,
  prefix: string,
  candidate: { value: string; gender?: string | null },
  existingApproved: string[] = [],
): Promise<JudgeCallResult> {
  // Variable suffix after the cached prefix (judge-prompt §7): rotating
  // existing-approved list (most recent 50, §6) + the candidate.
  const suffixParts: string[] = [];
  if (existingApproved.length > 0) {
    suffixParts.push(
      `## EXISTING APPROVED COMPONENTS (for near-duplicate detection)\n\n${existingApproved.slice(-50).join(", ")}`,
    );
  }
  suffixParts.push(
    `## CANDIDATE\n\nName: ${candidate.value}${candidate.gender ? `\nGender: ${candidate.gender}` : ""}`,
  );

  const response = await client.messages.create({
    model: MODELS.judge,
    max_tokens: 256,
    system: [
      { type: "text", text: prefix, cache_control: { type: "ephemeral" } },
    ],
    messages: [{ role: "user", content: suffixParts.join("\n\n") }],
  });

  const text = response.content
    .filter((b): b is Anthropic.TextBlock => b.type === "text")
    .map((b) => b.text)
    .join("");

  return {
    ...parseJudgeResponse(text),
    costUsd: costUsd(MODELS.judge, response.usage),
    usage: response.usage,
  };
}

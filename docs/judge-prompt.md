# Judge Prompt — Specification

**Lives in:** `/agent` (monorepo)
**Companion to:** agent-spec.md

> **RECONCILIATION NOTE (2026-06-10):** The judge runs on `claude-sonnet-4-6` (operator override of the earlier Haiku choice — quality over cost) as a **separate API call with a cached prefix**, never as a turn inside the generation conversation. The judge evaluates the **name only** — not pronunciation or meaning. §5's canonical example lists are capped at **8 per component type** (agent-spec.md §6). Everything else stands as written.

The judge is a binary pass/fail evaluator for name components. It runs as part of Phase 3 (name generation) of the agent pipeline. Every candidate component is judged before being inserted into Supabase.

This is the single highest-leverage prompt in the system. Get it right.

---

## 1. Design philosophy

**Binary, not scored.** The judge outputs `pass` or `fail`. No 1-5 scale, no "uncertain" or "flag for review" verdict. Research backs binary scoring for triage tasks: more consistent across runs, less verbose, easier to audit.

**Brief-led, canonically-grounded.** The naming guide (produced in Phase 1 research) is the primary authority. Canonical examples illustrate the guide in practice. The judge uses both, but the guide drives.

**Default to pass.** When a candidate plausibly fits the guide, pass it. Failing is reserved for confident violations. The human review step catches what slips through; over-rejecting is more harmful than under-rejecting because constrained entities can't reach the component floor if the judge is too strict.

**No exemplars.** The brief + canonical examples carry the calibration. No few-shot examples beyond what's in the brief itself.

---

## 2. The prompt

```
You are evaluating fantasy name components for a name generator website.
Answer one question: does this candidate belong in the pool? Pass or fail.

## ENTITY: {entity_name} — {category_name}

## COMPONENT TYPE: {component_type}

(The candidate is being evaluated as a {component_type} component — e.g.,
a given name, family name, clan name, epithet, title, or child name.)

## NAMING GUIDE (the primary authority)

{naming_guide}

This guide describes the patterns, conventions, and variations that
define authentic names for this entity. It is your primary source of
truth. The canonical examples below illustrate what the guide describes
in practice — use them to ground your judgment, not as a checklist.

## CANONICAL EXAMPLES (illustrating the guide)

{canonical_examples}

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

## CANDIDATE

Name: {candidate_value}
{candidate_gender_if_applicable}

## OUTPUT

Respond with valid JSON only, no preamble:

{
  "verdict": "pass" | "fail",
  "reason": "<one sentence explaining the verdict>"
}
```

---

## 3. Variables

| Variable | Source | Notes |
|----------|--------|-------|
| `{entity_name}` | `entities.name` | e.g., "Elf" |
| `{category_name}` | `categories.name` | e.g., "Dungeons & Dragons" |
| `{component_type}` | The current type being judged | e.g., "given", "family", "clan" |
| `{naming_guide}` | Compiled from Phase 1 research outputs | See section 4 |
| `{canonical_examples}` | List from Phase 1 research, scoped to this component type | See section 5 |
| `{candidate_value}` | The name string being judged | e.g., "Aelindra" |
| `{candidate_gender_if_applicable}` | "Gender: female" or omitted | Only for components where gender is applicable |
| `{existing_approved}` | Optional: list of already-approved components for near-duplicate detection | See section 6 |

---

## 4. The naming guide content

The `{naming_guide}` insert is the most important variable. It's the Phase 1 research output, compiled into a focused brief. Required content:

**Phonetic conventions.** What sounds belong, what sounds don't. Vowel patterns, consonant patterns, common diphthongs, syllable structures. Specific to the entity.

**Cultural rules and prohibitions.** Things the tradition does NOT do. Examples:
- Drow names cannot contain the letter L (in-universe taboo)
- Tolkien Elven names don't use English phonetic conventions
- Samurai given names follow specific kanji compound rules

**Variations within the tradition.** Sub-traditions, regional variants, gender variants if they meaningfully differ. The judge must understand that one entity can have multiple valid patterns.

**Length and structural patterns.** Typical length ranges, common prefixes/suffixes, structural templates if applicable.

**What this component type does in this tradition.** A `given` name for Drow vs. a `clan` name for Drow are entirely different things; the guide must scope to the current `component_type`.

The brief should be 200-500 words per entity. Longer becomes hard for the judge to apply consistently; shorter starves it of grounding.

---

## 5. Canonical examples format

```
GIVEN (male): Aramil, Aust, Beiro, Berrian, Carric, Enialis, Erdan, Erevan, Galinndan, Hadarai, Heian, Himo, Immeral, Ivellios, Laucian, Mindartis, Paelias, Peren, Quarion, Riardon, Rolen, Soveliss, Thamior, Tharivol, Theren, Varis

GIVEN (female): Adrie, Althaea, Anastrianna, Andraste, Antinua, Bethrynna, Birel, Caelynn, Drusilia, Enna, Felosial, Ielenia, Jelenneth, Keyleth, Leshanna, Lia, Meriele, Mialee, Naivara, Quelenna, Quillathe, Sariel, Shanairra, Shava, Silaqui, Theirastra, Thia, Vadania, Valanthe, Xanaphia

FAMILY (Elvish form): Mystralath, Floshem, Caphaxath, Xistrith, Ofandrus, Netyoive

FAMILY (Common-translated form): Amakiir, Amastacia, Galanodel, Holimion, Ilphelkiir, Liadon, Meliamne, Naïlo, Siannodel, Xiloscient
```

Only include canonical examples for the component type currently being judged. Don't dilute with examples from other types.

If the entity has fewer than ~10 canonical examples per type, that's a signal Phase 1 research was thin. Consider it a research quality issue, not a prompt issue.

---

## 6. Near-duplicate detection

The `{existing_approved}` variable is optional. When present, it's a list of already-approved components for this entity and type. The judge uses this to fail candidates that are near-duplicates.

This works alongside the deterministic Levenshtein dedup that runs before the judge. The judge catches semantic near-duplicates (Aelar/Aelir/Aelin where Levenshtein distance is 2 but they're stylistically identical), while Levenshtein catches surface duplicates.

For initial runs where the pool is empty, omit this variable. After ~10-20 approved components exist, start passing the list to the judge.

**Practical cap:** include only the most recently approved 30-50 to keep the prompt size reasonable. Older components have been seen and are unlikely to produce close near-duplicates.

---

## 7. Prompt caching

The judge prompt has a stable prefix (the entity brief and canonical examples) and a variable suffix (the candidate name). This is ideal for prompt caching.

**Cache structure:**

```
[CACHED PREFIX]
- Static instructions
- {entity_name}, {category_name}, {component_type}
- {naming_guide}
- {canonical_examples}
- "HOW TO JUDGE" section
- "OUTPUT" instructions

[VARIABLE SUFFIX]
- {existing_approved} (rotates as components get approved)
- {candidate_value} (changes per judgment)
```

For a 75-component validation pass on one entity-type pair, the stable prefix is cached once and reused 75 times. Estimated savings: ~85% on input tokens after the first call.

Set the `cache_control` parameter on the stable prefix. See Anthropic's prompt caching docs for the current API shape.

---

## 8. Output parsing

The judge MUST respond with valid JSON. The agent code parses with:

```typescript
function parseJudgeResponse(raw: string): { verdict: 'pass' | 'fail', reason: string } {
  // Strip any preamble (shouldn't be any, but be defensive)
  const jsonMatch = raw.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error('Judge returned no JSON');
  }

  const parsed = JSON.parse(jsonMatch[0]);

  if (!['pass', 'fail'].includes(parsed.verdict)) {
    throw new Error(`Invalid verdict: ${parsed.verdict}`);
  }

  if (typeof parsed.reason !== 'string') {
    throw new Error('Missing or invalid reason');
  }

  return parsed;
}
```

On parse failure: log the raw response, default to `pass` (default to pass philosophy), and flag the run for review. Persistent parse failures indicate a model issue worth investigating.

---

## 9. Storing judge output

The judge's verdict and reason are stored on the `name_components` row:

```sql
judge_verdict    text check (judge_verdict in ('pass','fail'))
judge_reason     text
```

Note this is independent of `status`. The judge writes its opinion; the human writes the canonical status. A human can approve a name the judge failed, and vice versa.

The judge_reason field is useful for:
- Auditing judge consistency over time
- Spotting patterns in what's getting rejected
- Calibrating future prompt iterations

---

## 10. Tested behavior

The prompt was validated against seeded problem cases:

**Dwarves (20 candidates, 16 passed):**
- Failed correctly: "Kevin" (real-world), "Stonebeard" generated as a given name (the guide specifies Stonebeard is an epithet form), "Briansson" (real-world stem)
- Passed correctly: Authentic-feeling invented dwarf names following the guide's phonetic patterns

**Drow (20 candidates, 15 passed):**
- Failed correctly: "Drizzt" (canonical character), "Aelthorin" (the L-taboo violation), "Lolthar" (L-taboo), "Xzqqthrn" (pure consonant gibberish)
- Passed correctly: Names following Drow phonetic patterns without violating the L-taboo

These test cases are the canonical regression check. Re-run them whenever the judge prompt is modified.

---

## 11. Iteration discipline

The judge prompt will want to grow over time. Resist this.

Every additional rule, every additional clarification, makes the prompt harder for the model to apply consistently. The current prompt is deliberately compact: rules in one place, instructions in another, ground truth (the brief) carrying the weight.

If the judge starts producing wrong verdicts, the first instinct should be: is the BRIEF wrong? Is the BRIEF missing something? The fix is usually upstream in Phase 1 research, not in the judge prompt itself.

The judge prompt should change rarely. The brief content changes per entity.

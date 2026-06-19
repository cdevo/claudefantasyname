import { readFile } from "node:fs/promises";
import path from "node:path";
import { REPO_ROOT } from "./env.js";

// Phase prompts for the generation conversation (agent-spec §2-§7). The
// system prompt + writing style + schema description form the cached prefix;
// phase prompts are ordinary user turns appended to the cached history.

export async function buildSystemBlocks(): Promise<
  { type: "text"; text: string; cache_control?: { type: "ephemeral" } }[]
> {
  const writingStyle = await readFile(
    path.join(REPO_ROOT, "docs", "writing-style.md"),
    "utf8",
  );

  const system = `You are the generation pipeline for a fantasy name generator website. You turn one entity (e.g. "D&D Elf") into: researched sources, a generator configuration, a pool of name components, and a naming guide draft. You work in five phases; each phase's user message tells you exactly what to produce. Respond to every phase with a single JSON object inside a \`\`\`json fenced block and nothing else outside it.

HARD RULES that apply to every phase:
- Copyright hygiene: the full canonical name list you research is a transient artifact for the validators. It may appear ONLY in the research phase output field named "canonical", and must NEVER be reproduced wholesale (the complete compiled roster) in guide prose, generation_rules, sources snippets, or meta fields. Within guide prose you MAY use canonical names freely where they teach the reader, always with a short identity handle on first mention; just never dump the entire list. generation_rules carries only a handful of representative style examples per component type.
- Every generated name component must include pronunciation (lowercase hyphenated syllables, stressed syllable in CAPS, e.g. "ay-LIN-druh") and meaning (a short evocative phrase). You invented the name, so you know how it sounds and what it evokes.
- Never copy a canonical name verbatim as a candidate. New names written to the same rules.
- Database fields you output map 1:1 to the entities table: generation_mode (invented|curated|hybrid), naming_pattern (e.g. "{given} {family}", "?" marks optional slots; valid types: given, family, clan, epithet, title, child), supports_gender + gender_options, supports_lineage + lineage_label, supports_epithet + epithet_label, length_options, default_filters, generation_rules, and the guide as "sections" (an ordered array of {heading, body_md}; the first element may be a headingless lede).

WRITING STYLE (binding for all prose you draft):

${writingStyle}`;

  return [
    {
      type: "text",
      text: system,
      cache_control: { type: "ephemeral" },
    },
  ];
}

export function researchPrompt(entityName: string, categoryName: string): string {
  return `PHASE 1 — RESEARCH for entity "${entityName}" in category "${categoryName}".

Use web search to research this entity's naming tradition. Stop criteria: at least one canonical/official source, at least one wiki source, coverage of the major variants, and enough material for the guide sections. If 3-4 searches don't get there, return viability "defer" with a reason instead of padding.

Return JSON:
{
  "viability": "ok" | "defer",
  "defer_reason": "<only when defer>",
  "sources": [{"id": "src_001", "url": "...", "title": "...", "source_type": "official_lore|wiki_fandom|wikipedia|academic|forum|other", "used_inline": true|false, "snippet": "<one line, NO canonical name lists>"}],
  "naming_guide": "<200-500 word brief that will drive the judge: phonetic conventions, cultural rules and prohibitions, variations within the tradition, length/structural patterns, and what each component type means in this tradition>",
  "canonical": {"<component_type or component_type_gender like given_male>": ["every canonical name you found", "..."]},
  "has_child_names": true|false,
  "subraces_or_variants": ["names of major subraces/variants that deserve their own future entities"]
}`;
}

export function configPrompt(): string {
  return `PHASE 2 — CONFIG. Using your research, configure the generator.

Length bucket defaults: short ≤5 letters or 1-2 syllables; medium 6-9 letters; long ≥10 letters or 4+ syllables. Override in generation_rules prose only if the tradition warrants it. Subraces are never a filter; they become relationship proposals in phase 5.

Return JSON:
{
  "generation_mode": "invented" | "curated" | "hybrid",
  "naming_pattern": "...",
  "supports_gender": true|false,
  "gender_options": ["male","female"],
  "supports_lineage": true|false,
  "lineage_label": "..." | null,
  "supports_epithet": true|false,
  "epithet_label": "..." | null,
  "length_options": ["short","medium","long"],
  "default_filters": {},
  "generation_rules": "<patterns and rules prose; AT MOST 8 canonical examples per component type>",
  "hard_rules": {"banned_letters": [], "banned_substrings": [], "max_apostrophes": 1, "min_letters": 2, "max_letters": 24},
  "canonical_examples_for_judge": {"<component_type>": ["up to 8 representative canonical examples"]}
}`;
}

export function generationPrompt(
  componentType: string,
  gender: string | null,
  batchSize: number,
  rejectedFeedback: string[],
): string {
  const feedback =
    rejectedFeedback.length > 0
      ? `\n\nRecent rejections to learn from (do not repeat these mistakes):\n${rejectedFeedback
          .slice(-10)
          .map((r) => `- ${r}`)
          .join("\n")}`
      : "";
  return `PHASE 3 — GENERATE ${batchSize} candidate "${componentType}" components${gender ? ` (gender: ${gender})` : " (gender-neutral, gender null)"}.

Each candidate follows the naming guide and generation rules you produced. Vary first letters, syllable counts, and stress positions across the batch. Do not reuse canonical names or values you've already generated in this conversation.${feedback}

Return JSON:
{"candidates": [{"value": "...", "gender": ${gender ? `"${gender}"` : "null"}, "length_bucket": "short|medium|long", "pronunciation": "ay-LIN-druh", "meaning": "<short evocative phrase>"}]}`;
}

export function draftingPrompt(): string {
  return `PHASE 4 — GUIDE DRAFTING. Write the guide as a flowing article in the writing style from your instructions (it is binding: DM-voice, hook before the first fact of every section, show an assembled example before explaining the rule, identity handles on canonical names, sentence rhythm, no banned vocabulary).

STRUCTURE — a flexible, ordered list of sections, each a human heading plus body:
- The FIRST section has heading: null. It is the lede: 2-4 short paragraphs that open the article above the first heading (its opening line becomes the page subtitle). It may briefly preview the name structure.
- Every other section has a natural human heading (e.g. "The Lore Behind <X> Names", "How to Create a <X> Name", "Famous <X> Names and What They Teach"). Title Case, no trailing punctuation.
- Use "###" or deeper for any sub-structure WITHIN a section. Never use "##" inside a body — a "## " line always starts a new top-level section.

Cover the arc that fits this entity, omitting what doesn't apply: lore that explains why the names sound as they do; the naming formula; what the names should sound like; how to build a given name; gendered patterns (only if gendered); lineage/family/House names (only if it has them); titles & epithets (only if it has them); naming by faction/faith/variant (only if meaningful contrasts exist); ready-to-use name examples grouped by character type; dos and don'ts; famous examples with handles and the lesson each teaches; a short generator formula; a closing. Omit any section with thin material rather than padding it.

Canonical names: use them freely where they teach — always with a 3-8 word identity handle on first mention. You MAY show real proper nouns as illustration. Add a light touch of inline markdown links to your sources for grounded claims (lore, etymology); don't over-cite.

Return JSON: {"sections": [{"heading": null, "body_md": "..."}, {"heading": "The Lore Behind ...", "body_md": "..."}, ...]}  (sections in render order)`;
}

export function finalizePrompt(componentCounts: Record<string, number>): string {
  return `PHASE 5 — FINALIZE. Current pending component counts in the database: ${JSON.stringify(componentCounts)}.

Return JSON:
{
  "meta_title": "<~60 chars, franchise-prefixed>",
  "meta_description": "<~155 chars>",
  "structured_data": {"@type": "Article", "headline": "...", "description": "..."},
  "relationships": [{"to_entity_slug_proposed": "kebab-slug", "relationship": "subrace_of|parent_of|related_to|rivals_with|derived_from|variant_of|same_universe", "notes": "..."}],
  "editor_notes": "<confidence levels, deferral flags, suggested follow-up entities>",
  "keyword_target": "<primary search keyword>"
}`;
}

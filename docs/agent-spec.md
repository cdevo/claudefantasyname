# Agent Spec — Generation Pipeline

**Lives in:** `/agent` · **Companion to:** judge-prompt.md, writing-style.md, draft-format.md, schema-spec.md v3

The agent turns an entity name into a reviewable draft: a researched naming guide, a configured generator, a judged component pool in Supabase (`status='pending'`), and a draft markdown file in `/content`. It is the factory; the website never calls it.

---

## 1. Execution model

- **Local CLI**, run by the operator: `npm run agent <category>/<entity>` (and `npm run agent:queue` to process `/agent/queue/queue.json` sequentially). No hosting, no cron, no deployment. It reads `ANTHROPIC_API_KEY` and `SUPABASE_SERVICE_ROLE_KEY` from `/agent/.env.local`.
- **One Claude conversation per entity** on `claude-opus-4-8`, five sequential phases, **progressive Supabase writes after each phase** so interruptions lose nothing. The conversation is resumable: `agent_runs.current_phase` + `phase_completed_at` identify the restart point, and prior-phase outputs are reloaded from Supabase into a fresh conversation.
- **Prompt caching on all stable context** (system prompt, writing-style doc, schema description). Accumulated conversation history is cached across turns by default.
- The **judge is not part of this conversation.** It is a separate `claude-sonnet-4-6` call per candidate with its own cached prefix (judge-prompt.md §7). *(Operator override 2026-06-10: Sonnet replaces Haiku everywhere — quality over cost.)*

## 2. Phase 1 — Research

Web-search-driven. Stop criteria: ≥1 canonical/official source, ≥1 wiki source, sources covering each variant, and enough material for the guide sections. If 3–4 searches don't get there, set `editor_notes` with a deferral flag and stop the run cleanly (`agent_runs.status='interrupted'`, note why).

Outputs written to the `entities` row: `sources` (jsonb), and the **naming guide** — the 200–500 word brief that drives the judge (phonetics, prohibitions, variations, length/structure, what each component type means in this tradition). The full canonical example list is captured at this point — see §6 for where it may and may not live.

## 3. Phase 2 — Config

Sets `generation_mode`, `naming_pattern`, `supports_gender`/`gender_options`, `supports_lineage`/`lineage_label`, `supports_epithet`/`epithet_label`, `length_options`, `default_filters`, and writes `generation_rules` (patterns and rules prose; ≤8 canonical examples max). Subraces are never a filter — if research surfaces major subraces, they become `relationships` proposals for future entities (Phase 5).

**Length bucket defaults** (override per entity in `generation_rules` when the tradition warrants): short ≤5 letters or 1–2 syllables; medium 6–9 letters; long ≥10 letters or 4+ syllables. The agent assigns `length_bucket` per component; the website only ever filters the stored value.

## 4. Phase 3 — Component generation

For each component type in `naming_pattern` (plus `child` if the tradition has child names), generate candidates in batches of ~20 until the pool target is met. **Target 75 per type/gender, floor 30.** If the floor can't be met after reasonable regeneration, flag in `editor_notes` rather than padding with weak candidates.

**Candidate shape** (every candidate, no exceptions):

```json
{
  "value": "Aelindra",
  "gender": "female",            // or null for neutral / N-A types
  "length_bucket": "medium",
  "pronunciation": "ay-LIN-druh", // lowercase hyphenated syllables, stressed syllable CAPS
  "meaning": "starlight-born; an old moon-elf given name"
}
```

Pronunciation and meaning are generated **with** the name by the same Opus turn — the model that invented the name knows how it should sound and what it evokes. They are required fields.

**Validation pipeline per candidate, in order (cheapest first):**

1. **Deterministic checks** — charset rules from `generation_rules` (e.g., apostrophe limits, banned letters like the drow L-taboo as a hard rule when stated); length bounds; `length_bucket` sanity vs. the defaults; **canonical exact-match rejection** (case-insensitive equality against the full transient canonical list); **Levenshtein dedup** against the existing pool for this entity+type (reject distance ≤2 normalized similarity); **pronunciation sanity** (non-empty, `[a-z-]` charset with one CAPS syllable, hyphen count within ±1 of estimated syllables).
2. **Judge** — one `claude-sonnet-4-6` call (judge-prompt.md). Name only; the judge never sees or scores pronunciation/meaning. Default-to-pass philosophy stands.
3. Passing candidates are inserted to `name_components` with `status='pending'`, `judge_verdict='pass'`, full candidate fields, and a `generation_batch_id`. Failing candidates are **not inserted**.

## 5. Phase 4 — Guide drafting

Writes the guide as an ordered `sections` array (`{heading, body_md}` in render order; the first element may be a headingless lede), with material from Phase 1 and voice per `writing-style.md` (load it into cached context verbatim). Headings are free-form `## Human Heading`; sub-structure within a body uses `###`+. Include only the sections that fit the entity — omit thin material rather than padding it. Light inline citations on grounded claims (lore, etymology); don't over-cite.

## 6. Copyright hygiene (hard rules)

- The **full canonical name list is a transient artifact**: it lives in the conversation and in `/agent/runs/<run_id>/canonical.json` (gitignored) for the validators and any later top-up run. The **complete compiled roster** is **never** reproduced wholesale in `generation_rules`, the guide `sections`, `sources.snippet`, or the draft file — that anti-compilation rule is the real copyright safeguard.
- **Within guide prose, canonical names may be used freely where they teach the reader** (operator decision, 2026-06-15: match the drow exemplar's register), always with a short identity handle on first mention. The point is to teach, not to republish a list.
- `generation_rules` and the judge prompt's `{canonical_examples}` variable carry only a handful of representative style examples per component type — enough to ground the judge, not a dumped list.
- The deterministic exact-match check (§4.1) remains the output-side guarantee that generated names never copy a canonical one verbatim.

## 7. Phase 5 — Finalize

Generates `meta_title`/`meta_description`/`structured_data`, surfaces `relationships` proposals (including subrace candidates from §3), writes `editor_notes` (confidence levels, deferral flags, suggested follow-up entities), regenerates `component_summary` from live Supabase counts, and writes the draft to `/content/drafts/<category>/<entity>.md` per draft-format.md with `publish_status: review`. Marks the run `complete`.

## 8. Cost, models, observability

- Conversation: `claude-opus-4-8` ($5/$25 per M). Judge: `claude-sonnet-4-6` ($3/$15 per M), ~150–300 calls/entity, ~85–90% of judge input served from cache.
- Envelope: **$5–12 per entity** (revised for the Sonnet judge); hard-stop a run and mark `failed` if projected cost exceeds $15 (guards against loops).
- Every run writes `agent_runs` progressively: phase timestamps, tokens (in/out/cached), `cost_usd`, model, and an `output_summary` like `{candidates_generated, deterministic_rejects, judge_fails, inserted, sections_drafted}`.
- Batch API is deliberately not used in v1 (PRD §6).

## 9. Regression check

After any change to the judge prompt, the brief template, or the validators, re-run the seeded dwarf/drow cases from judge-prompt §10 and confirm identical verdicts before processing new entities.

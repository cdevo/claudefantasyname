import Anthropic from "@anthropic-ai/sdk";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { AGENT_ROOT, DRAFTS_DIR } from "./env.js";
import { serviceClient } from "./db.js";
import { CostHardStopError, CostTracker, MODELS } from "./pricing.js";
import { buildJudgePrefix, judgeCandidate } from "./judge.js";
import { validateCandidate, type Candidate, type HardRules } from "./validators.js";
import {
  buildSystemBlocks,
  configPrompt,
  draftingPrompt,
  finalizePrompt,
  generationPrompt,
  researchPrompt,
} from "./prompts.js";

// The five-phase generation pipeline (agent-spec.md). One Opus conversation
// per entity with prompt caching; progressive Supabase writes after each
// phase; resumable from agent_runs.current_phase; $15 hard stop.

const PHASES = ["research", "config", "generation", "drafting", "finalize"] as const;
type Phase = (typeof PHASES)[number];

const POOL_TARGET = 75;
const POOL_FLOOR = 30;
const BATCH_SIZE = 20;
const MAX_BATCHES_PER_POOL = 9;

interface ResearchOutput {
  viability: "ok" | "defer";
  defer_reason?: string;
  sources: Record<string, unknown>[];
  naming_guide: string;
  canonical: Record<string, string[]>;
  has_child_names: boolean;
  subraces_or_variants: string[];
}

interface ConfigOutput {
  generation_mode: string;
  naming_pattern: string;
  supports_gender: boolean;
  gender_options: string[];
  supports_lineage: boolean;
  lineage_label: string | null;
  supports_epithet: boolean;
  epithet_label: string | null;
  length_options: string[];
  default_filters: Record<string, unknown>;
  generation_rules: string;
  hard_rules: HardRules;
  canonical_examples_for_judge: Record<string, string[]>;
}

interface RunState {
  runId: string;
  entityId: string;
  entitySlug: string;
  categorySlug: string;
  entityName: string;
  categoryName: string;
  research?: ResearchOutput;
  config?: ConfigOutput;
  messages: Anthropic.MessageParam[];
  outputSummary: Record<string, number>;
}

const log = (msg: string) => console.log(msg);

function extractJson<T>(text: string): T {
  const fenced = text.match(/```json\s*([\s\S]*?)```/);
  const raw = fenced ? fenced[1] : (text.match(/\{[\s\S]*\}/)?.[0] ?? "");
  return JSON.parse(raw) as T;
}

export async function runAgent(
  categorySlug: string,
  entitySlug: string,
  opts: { resume?: boolean } = {},
): Promise<void> {
  const supabase = serviceClient();
  const anthropic = new Anthropic();
  const cost = new CostTracker();

  // --- resolve category + entity row (create draft row if absent) ---
  const { data: category } = await supabase
    .from("categories")
    .select("id, name")
    .eq("slug", categorySlug)
    .single();
  if (!category) throw new Error(`Unknown category "${categorySlug}"`);

  const entityName = entitySlug
    .split("-")
    .map((w) => w[0].toUpperCase() + w.slice(1))
    .join(" ");

  let { data: entity } = await supabase
    .from("entities")
    .select("id, name, publish_status")
    .eq("slug", entitySlug)
    .maybeSingle();
  if (!entity) {
    const { data: created, error } = await supabase
      .from("entities")
      .insert({
        slug: entitySlug,
        category_id: category.id,
        name: entityName,
        publish_status: "draft",
      })
      .select("id, name, publish_status")
      .single();
    if (error) throw error;
    entity = created;
    log(`✓ Created draft entity row (${entitySlug})`);
  }

  // --- resume or start a run ---
  let runId: string;
  let startPhase: Phase = "research";
  if (opts.resume) {
    const { data: prior } = await supabase
      .from("agent_runs")
      .select("id, current_phase, status")
      .eq("entity_id", entity.id)
      .in("status", ["interrupted", "failed", "running"])
      .order("started_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (!prior) throw new Error("No resumable run found; run without --resume");
    runId = prior.id;
    const idx = PHASES.indexOf((prior.current_phase ?? "research") as Phase);
    startPhase = PHASES[Math.max(idx, 0)];
    await supabase
      .from("agent_runs")
      .update({ status: "running" })
      .eq("id", runId);
    log(`✓ Resuming run ${runId.slice(0, 8)}… from phase "${startPhase}"`);
  } else {
    const { data: run, error } = await supabase
      .from("agent_runs")
      .insert({
        entity_id: entity.id,
        run_type: "initial_draft",
        current_phase: "research",
        status: "running",
        model_used: MODELS.conversation,
        input_summary: { category: categorySlug, entity: entitySlug },
      })
      .select("id")
      .single();
    if (error) throw error;
    runId = run.id;
  }

  const runsDir = path.join(AGENT_ROOT, "runs", runId);
  await mkdir(runsDir, { recursive: true });

  const state: RunState = {
    runId,
    entityId: entity.id,
    entitySlug,
    categorySlug,
    entityName: entity.name,
    categoryName: category.name,
    messages: [],
    outputSummary: {
      candidates_generated: 0,
      deterministic_rejects: 0,
      judge_fails: 0,
      judge_parse_failures: 0,
      inserted: 0,
      sections_drafted: 0,
    },
  };

  // On resume, reload prior-phase outputs from the gitignored runs dir and
  // seed the fresh conversation with them (agent-spec §1: prior-phase outputs
  // are reloaded into a fresh conversation).
  let pendingContext: string | null = null;
  if (startPhase !== "research") {
    state.research = JSON.parse(
      await readFile(path.join(runsDir, "research.json"), "utf8"),
    );
    if (PHASES.indexOf(startPhase) > PHASES.indexOf("config")) {
      state.config = JSON.parse(
        await readFile(path.join(runsDir, "config.json"), "utf8"),
      );
    }
    pendingContext = `CONTEXT RELOADED FROM A PRIOR INTERRUPTED RUN — treat these as the outputs you produced in earlier phases of this conversation.

NAMING GUIDE:
${state.research?.naming_guide ?? ""}

SOURCES: ${JSON.stringify(state.research?.sources ?? [])}

${state.config ? `GENERATION RULES:\n${state.config.generation_rules}\n\nCONFIG: ${JSON.stringify({ ...state.config, generation_rules: undefined })}` : ""}`;
  }

  const systemBlocks = await buildSystemBlocks();

  // One conversation turn: append user prompt, call Opus (streaming, cached
  // history breakpoint on the latest turn), append assistant reply.
  async function turn(prompt: string, useWebSearch = false): Promise<string> {
    cost.assertUnderHardStop();
    // Max 4 cache_control blocks per request: keep ONE rolling breakpoint on
    // the newest user turn (plus the system block). Earlier breakpoints stay
    // readable server-side; only the marker moves forward.
    for (const message of state.messages) {
      if (Array.isArray(message.content)) {
        for (const block of message.content) {
          if ("cache_control" in block) delete block.cache_control;
        }
      }
    }
    if (pendingContext) {
      prompt = `${pendingContext}\n\n---\n\n${prompt}`;
      pendingContext = null;
    }
    state.messages.push({
      role: "user",
      content: [
        {
          type: "text",
          text: prompt,
          cache_control: { type: "ephemeral" },
        },
      ],
    });

    let text = "";
    // Server-side web search can pause the turn; resume until completion.
    for (let hop = 0; hop < 8; hop++) {
      const stream = anthropic.messages.stream({
        model: MODELS.conversation,
        max_tokens: 32000,
        thinking: { type: "adaptive" },
        system: systemBlocks,
        messages: state.messages,
        ...(useWebSearch
          ? { tools: [{ type: "web_search_20260209" as const, name: "web_search" as const }] }
          : {}),
      });
      const message = await stream.finalMessage();
      cost.add(MODELS.conversation, message.usage);

      state.messages.push({ role: "assistant", content: message.content });
      text = message.content
        .filter((b): b is Anthropic.TextBlock => b.type === "text")
        .map((b) => b.text)
        .join("");

      if (message.stop_reason !== "pause_turn") break;
      // pause_turn: re-send as-is; the server resumes the tool loop.
    }
    return text;
  }

  async function completePhase(phase: Phase): Promise<void> {
    const { data } = await supabase
      .from("agent_runs")
      .select("phase_completed_at")
      .eq("id", runId)
      .single();
    const next = PHASES[PHASES.indexOf(phase) + 1] ?? "complete";
    await supabase
      .from("agent_runs")
      .update({
        current_phase: next,
        phase_completed_at: {
          ...((data?.phase_completed_at as Record<string, string>) ?? {}),
          [phase]: new Date().toISOString(),
        },
        cost_usd: cost.costUsd.toFixed(4),
        tokens_in: cost.tokensIn,
        tokens_out: cost.tokensOut,
        tokens_cached: cost.tokensCached,
        output_summary: state.outputSummary,
      })
      .eq("id", runId);
  }

  async function failRun(status: "failed" | "interrupted", message: string) {
    await supabase
      .from("agent_runs")
      .update({
        status,
        error_message: message,
        completed_at: new Date().toISOString(),
        cost_usd: cost.costUsd.toFixed(4),
        tokens_in: cost.tokensIn,
        tokens_out: cost.tokensOut,
        tokens_cached: cost.tokensCached,
        output_summary: state.outputSummary,
      })
      .eq("id", runId);
  }

  try {
    // ---------- PHASE 1: RESEARCH ----------
    if (PHASES.indexOf(startPhase) <= PHASES.indexOf("research")) {
      log(`▶ Phase 1 — research (${state.entityName}, web search)`);
      const text = await turn(
        researchPrompt(state.entityName, state.categoryName),
        true,
      );
      const research = extractJson<ResearchOutput>(text);
      state.research = research;

      await writeFile(
        path.join(runsDir, "research.json"),
        JSON.stringify(research, null, 2),
      );
      await writeFile(
        path.join(runsDir, "canonical.json"),
        JSON.stringify(research.canonical, null, 2),
      );

      if (research.viability === "defer") {
        await supabase
          .from("entities")
          .update({ editor_notes: `DEFERRED by agent: ${research.defer_reason}` })
          .eq("id", state.entityId);
        await failRun("interrupted", `research deferral: ${research.defer_reason}`);
        log(`⚠ Research deferred: ${research.defer_reason}`);
        return;
      }

      await supabase
        .from("entities")
        .update({ sources: research.sources })
        .eq("id", state.entityId);
      await completePhase("research");
      log(`✓ Research: ${research.sources.length} sources, brief ${research.naming_guide.split(/\s+/).length} words`);
    }

    // ---------- PHASE 2: CONFIG ----------
    if (PHASES.indexOf(startPhase) <= PHASES.indexOf("config")) {
      log("▶ Phase 2 — config");
      const text = await turn(configPrompt());
      const config = extractJson<ConfigOutput>(text);
      state.config = config;
      await writeFile(
        path.join(runsDir, "config.json"),
        JSON.stringify(config, null, 2),
      );

      await supabase
        .from("entities")
        .update({
          generation_mode: config.generation_mode,
          naming_pattern: config.naming_pattern,
          supports_gender: config.supports_gender,
          gender_options: config.gender_options,
          supports_lineage: config.supports_lineage,
          lineage_label: config.lineage_label,
          supports_epithet: config.supports_epithet,
          epithet_label: config.epithet_label,
          length_options: config.length_options,
          default_filters: config.default_filters,
          generation_rules: config.generation_rules,
        })
        .eq("id", state.entityId);
      await completePhase("config");
      log(`✓ Config: pattern ${config.naming_pattern}`);
    }

    // ---------- PHASE 3: COMPONENT GENERATION ----------
    if (PHASES.indexOf(startPhase) <= PHASES.indexOf("generation")) {
      const research = state.research!;
      const config = state.config!;
      log("▶ Phase 3 — component generation");

      const types = [
        ...new Set(
          [...config.naming_pattern.matchAll(/\{([a-z]+)\??\}/g)].map((m) => m[1]),
        ),
      ];
      if (research.has_child_names && !types.includes("child")) types.push("child");

      // Pools per type/gender (gendered only for `given` when supported).
      const pools: { type: string; gender: string | null }[] = [];
      for (const t of types) {
        if (t === "given" && config.supports_gender) {
          for (const g of config.gender_options) pools.push({ type: t, gender: g });
          pools.push({ type: t, gender: null }); // neutral share
        } else {
          pools.push({ type: t, gender: null });
        }
      }

      const canonicalAll = new Set(
        Object.values(research.canonical).flat().map((v) => v.toLowerCase()),
      );

      for (const pool of pools) {
        // Neutral given pool gets a reduced target — it supplements the gendered ones.
        const target =
          pool.type === "given" && pool.gender === null && config.supports_gender
            ? Math.floor(POOL_TARGET / 3)
            : POOL_TARGET;

        // Dedup pool spans the whole type; the progress count is per
        // type+gender so resumed runs pick up where they stopped.
        const { data: existingRows } = await supabase
          .from("name_components")
          .select("value, gender")
          .eq("entity_id", state.entityId)
          .eq("component_type", pool.type);
        const existing = (existingRows ?? []).map((r) => r.value);
        let inserted = (existingRows ?? []).filter((r) =>
          pool.gender === null ? r.gender === null : r.gender === pool.gender,
        ).length;

        const judgePrefix = buildJudgePrefix({
          entityName: state.entityName,
          categoryName: state.categoryName,
          componentType: pool.type,
          namingGuide: research.naming_guide,
          canonicalExamples:
            config.canonical_examples_for_judge[
              pool.gender ? `${pool.type}_${pool.gender}` : pool.type
            ] ??
            config.canonical_examples_for_judge[pool.type] ??
            [],
        });

        const rejectedFeedback: string[] = [];
        const batchId = crypto.randomUUID();
        let batches = 0;

        while (inserted < target && batches < MAX_BATCHES_PER_POOL) {
          batches++;
          cost.assertUnderHardStop();
          const label = pool.gender ? `${pool.type}/${pool.gender}` : pool.type;
          log(`  ${label}: batch ${batches} (${inserted}/${target})`);

          const text = await turn(
            generationPrompt(pool.type, pool.gender, BATCH_SIZE, rejectedFeedback),
          );
          let candidates: Candidate[];
          try {
            candidates = extractJson<{ candidates: Candidate[] }>(text).candidates ?? [];
          } catch {
            log("  ⚠ unparseable batch, retrying");
            continue;
          }
          state.outputSummary.candidates_generated += candidates.length;

          for (const candidate of candidates) {
            if (inserted >= target) break;

            const reject = validateCandidate(candidate, {
              canonical: canonicalAll,
              existingValues: existing,
              rules: config.hard_rules,
            });
            if (reject) {
              state.outputSummary.deterministic_rejects++;
              rejectedFeedback.push(`"${candidate.value}": ${reject.rule} (${reject.detail})`);
              continue;
            }

            const verdict = await judgeCandidate(
              anthropic,
              judgePrefix,
              { value: candidate.value, gender: candidate.gender },
              existing.slice(-50),
            );
            cost.add(MODELS.judge, verdict.usage);
            if (verdict.parseFailed) state.outputSummary.judge_parse_failures++;

            if (verdict.verdict === "fail") {
              state.outputSummary.judge_fails++;
              rejectedFeedback.push(`"${candidate.value}": judge fail (${verdict.reason})`);
              continue; // failing candidates are NOT inserted (agent-spec §4.3)
            }

            const { error } = await supabase.from("name_components").insert({
              entity_id: state.entityId,
              component_type: pool.type,
              value: candidate.value,
              gender: candidate.gender,
              length_bucket: candidate.length_bucket,
              pronunciation: candidate.pronunciation,
              meaning: candidate.meaning,
              generation_batch_id: batchId,
              status: "pending",
              judge_verdict: "pass",
              judge_reason: verdict.reason,
            });
            if (!error) {
              inserted++;
              state.outputSummary.inserted++;
              existing.push(candidate.value);
            }
          }
        }

        // Reduced-target pools (neutral given) warn against their own target.
        if (inserted < Math.min(POOL_FLOOR, target)) {
          const note = `FLOOR NOT MET for ${pool.type}${pool.gender ? `/${pool.gender}` : ""}: ${inserted} after ${batches} batches`;
          log(`  ⚠ ${note}`);
          const { data: row } = await supabase
            .from("entities")
            .select("editor_notes")
            .eq("id", state.entityId)
            .single();
          await supabase
            .from("entities")
            .update({ editor_notes: [row?.editor_notes, note].filter(Boolean).join("\n") })
            .eq("id", state.entityId);
        }
      }
      await completePhase("generation");
      log(`✓ Generation: ${state.outputSummary.inserted} inserted, ${state.outputSummary.deterministic_rejects} deterministic rejects, ${state.outputSummary.judge_fails} judge fails ($${cost.costUsd.toFixed(2)})`);
    }

    // ---------- PHASE 4: DRAFTING ----------
    if (PHASES.indexOf(startPhase) <= PHASES.indexOf("drafting")) {
      log("▶ Phase 4 — guide drafting");
      const text = await turn(draftingPrompt());
      const { sections } = extractJson<{ sections: Record<string, string> }>(text);
      state.outputSummary.sections_drafted = Object.keys(sections).length;

      await supabase.from("entities").update(sections).eq("id", state.entityId);
      await writeFile(
        path.join(runsDir, "sections.json"),
        JSON.stringify(sections, null, 2),
      );
      await completePhase("drafting");
      log(`✓ Drafted ${Object.keys(sections).length} sections`);
    }

    // ---------- PHASE 5: FINALIZE ----------
    log("▶ Phase 5 — finalize");
    const { data: comps } = await supabase
      .from("name_components")
      .select("component_type, gender, status, value")
      .eq("entity_id", state.entityId);
    const counts: Record<string, number> = {};
    for (const c of comps ?? []) {
      const key = c.gender ? `${c.component_type}_${c.gender}` : c.component_type;
      counts[key] = (counts[key] ?? 0) + 1;
    }

    const text = await turn(finalizePrompt(counts));
    const fin = extractJson<{
      meta_title: string;
      meta_description: string;
      structured_data: Record<string, unknown>;
      relationships: { to_entity_slug_proposed: string; relationship: string; notes?: string }[];
      editor_notes: string;
      keyword_target: string;
    }>(text);

    await supabase
      .from("entities")
      .update({
        meta_title: fin.meta_title,
        meta_description: fin.meta_description,
        structured_data: fin.structured_data,
        keyword_target: fin.keyword_target,
        publish_status: "review",
        last_reviewed_by: "agent",
        last_reviewed_at: new Date().toISOString(),
      })
      .eq("id", state.entityId);

    if (fin.relationships?.length) {
      await supabase.from("entity_relationships").insert(
        fin.relationships.map((r) => ({
          from_entity_id: state.entityId,
          to_entity_slug_proposed: r.to_entity_slug_proposed,
          relationship: r.relationship,
          notes: r.notes ?? null,
          surfaced_by: "agent",
          status: "proposed",
        })),
      );
    }

    // Draft file per draft-format.md
    const draft = await composeDraftFile(state, fin, counts);
    const draftPath = path.join(DRAFTS_DIR, categorySlug, `${entitySlug}.md`);
    await mkdir(path.dirname(draftPath), { recursive: true });
    await writeFile(draftPath, draft, "utf8");
    log(`✓ Draft written: content/drafts/${categorySlug}/${entitySlug}.md`);

    await supabase
      .from("agent_runs")
      .update({
        current_phase: "complete",
        status: "success",
        completed_at: new Date().toISOString(),
        cost_usd: cost.costUsd.toFixed(4),
        tokens_in: cost.tokensIn,
        tokens_out: cost.tokensOut,
        tokens_cached: cost.tokensCached,
        output_summary: state.outputSummary,
      })
      .eq("id", runId);

    log(`\n✓ Run complete. Cost $${cost.costUsd.toFixed(2)} · ${state.outputSummary.inserted} pending components · review at /admin/curate/${entitySlug} and /preview/${entitySlug}`);
  } catch (err) {
    if (err instanceof CostHardStopError) {
      await failRun("failed", err.message);
      log(`✗ ${err.message}`);
      process.exitCode = 1;
      return;
    }
    await failRun("interrupted", String((err as Error).message ?? err));
    log(`✗ Run interrupted: ${(err as Error).message}`);
    log(`  Resume with: npm run agent ${categorySlug}/${entitySlug} -- --resume`);
    process.exitCode = 1;
  }
}

async function composeDraftFile(
  state: RunState,
  fin: { meta_title: string; meta_description: string; editor_notes: string; keyword_target: string; relationships: { to_entity_slug_proposed: string; relationship: string; notes?: string }[] },
  counts: Record<string, number>,
): Promise<string> {
  const supabase = serviceClient();
  const { data: entity } = await supabase
    .from("entities")
    .select("*")
    .eq("id", state.entityId)
    .single();
  if (!entity) throw new Error("entity vanished during finalize");

  const { data: samples } = await supabase
    .from("name_components")
    .select("component_type, gender, value")
    .eq("entity_id", state.entityId)
    .limit(1000);

  const sampleMap = new Map<string, string[]>();
  for (const s of samples ?? []) {
    const key = s.gender ? `${s.component_type}_${s.gender}` : s.component_type;
    const list = sampleMap.get(key) ?? [];
    if (list.length < 5) list.push(s.value);
    sampleMap.set(key, list);
  }

  const yamlEscape = (v: string) => v.replace(/"/g, '\\"');
  const summary = Object.entries(counts)
    .map(
      ([key, count]) =>
        `  ${key}:\n    approved: 0\n    pending: ${count}\n    rejected: 0\n    samples: [${(sampleMap.get(key) ?? []).join(", ")}]`,
    )
    .join("\n");

  const rels = fin.relationships
    .map(
      (r) =>
        `  - to_entity_slug_proposed: ${r.to_entity_slug_proposed}\n    relationship: ${r.relationship}\n    notes: ${r.notes ?? ""}\n    status: proposed`,
    )
    .join("\n");

  const sources = (entity.sources as { id?: string; url: string; title: string; source_type?: string; used_inline?: boolean; snippet?: string }[])
    .map(
      (s, i) =>
        `  - id: ${s.id ?? `src_${String(i + 1).padStart(3, "0")}`}\n    url: ${s.url}\n    title: "${yamlEscape(s.title)}"\n    source_type: ${s.source_type ?? "other"}\n    used_inline: ${s.used_inline ?? false}${s.snippet ? `\n    snippet: "${yamlEscape(s.snippet)}"` : ""}`,
    )
    .join("\n");

  const SECTION_KEYS = [
    "intro_md", "lore_md", "naming_conventions_md", "gender_notes_md",
    "lineage_structure_md", "epithet_traditions_md", "subfaction_notes_md",
    "dos_and_donts_md", "fun_facts_md", "cultural_context_md",
    "famous_examples_md", "inspiration_sources_md",
  ];
  const body = SECTION_KEYS.filter((k) => entity[k])
    .map((k) => `## ${k}\n\n${entity[k]}`)
    .join("\n\n");

  return `---
slug: ${state.entitySlug}
category_slug: ${state.categorySlug}
name: ${entity.name}
display_name: ${entity.display_name ?? entity.name}
display_order: ${entity.display_order ?? 0}

generation_mode: ${entity.generation_mode}
naming_pattern: "${entity.naming_pattern}"
supports_gender: ${entity.supports_gender}
gender_options: ${JSON.stringify(entity.gender_options)}
supports_lineage: ${entity.supports_lineage}
lineage_label: ${entity.lineage_label ?? "null"}
supports_epithet: ${entity.supports_epithet}
epithet_label: ${entity.epithet_label ?? "null"}
length_options: ${JSON.stringify(entity.length_options)}

meta_title: ${yamlEscape(fin.meta_title)}
meta_description: ${yamlEscape(fin.meta_description)}
keyword_target: ${fin.keyword_target}

sources:
${sources}

component_summary:
${summary}

relationships:
${rels || "  []"}

publish_status: review
editor_notes: |
${fin.editor_notes
  .split("\n")
  .map((l) => `  ${l}`)
  .join("\n")}
last_reviewed_by: agent
last_reviewed_at: ${new Date().toISOString()}

generation_rules: |
${String(entity.generation_rules ?? "")
  .split("\n")
  .map((l) => `  ${l}`)
  .join("\n")}
---

${body}
`;
}

import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { DRAFTS_DIR, env } from "./env.js";
import { serviceClient } from "./db.js";
import {
  buildEntityData,
  buildRelationships,
  parseDraft,
  requiredTypes,
} from "./draft.js";
import {
  checkFloors,
  isTransientError,
  needsForce,
  RETRY_BACKOFF_MS,
} from "./gates.js";

// npm run publish <category>/<entity> [--dry-run] [--diff] [--force] [--skip-revalidate]
// Thin coordinator: parse → validate → write (atomic via publish_entity) →
// revalidate → log. Never touches component status (publish-script.md §9).

const ok = (msg: string) => console.log(`✓ ${msg}`);
const bad = (msg: string) => console.log(`✗ ${msg}`);
const warn = (msg: string) => console.log(`⚠ ${msg}`);

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function main() {
  const args = process.argv.slice(2);
  const flags = {
    dryRun: args.includes("--dry-run"),
    diff: args.includes("--diff"),
    force: args.includes("--force"),
    skipRevalidate: args.includes("--skip-revalidate"),
  };
  const target = args.find((a) => !a.startsWith("--"));
  if (!target || !/^[a-z0-9-]+\/[a-z0-9-]+$/.test(target)) {
    console.error("Usage: npm run publish <category>/<entity> [--dry-run|--diff|--force|--skip-revalidate]");
    process.exit(2);
  }
  const [categorySlug, entitySlug] = target.split("/");
  const filePath = path.join(DRAFTS_DIR, categorySlug, `${entitySlug}.md`);

  const supabase = serviceClient();
  let logStatus: "success" | "warning" | "failed" = "failed";
  let logError: string | null = null;
  let revalidationStatus: "success" | "failed" | "skipped" = "skipped";
  let draftHash = "";

  const writeLog = async () => {
    const { error } = await supabase.from("publish_log").insert({
      entity_slug: entitySlug,
      category_slug: categorySlug,
      action: flags.dryRun ? "dry_run" : "publish",
      status: logStatus,
      error_message: logError,
      revalidation_status: revalidationStatus,
      flags_used: flags,
      draft_hash: draftHash,
    });
    if (error) warn(`publish_log write failed (${error.message}) — continuing`);
    else ok("Logged to publish_log");
  };

  try {
    // 1-2. Parse + validate
    let raw: string;
    try {
      raw = await readFile(filePath, "utf8");
    } catch {
      bad(`Draft not found: ${filePath}`);
      process.exit(1);
    }
    draftHash = createHash("sha256").update(raw).digest("hex").slice(0, 16);

    const { draft, errors, warnings } = parseDraft(raw, filePath);
    if (!draft) {
      bad("Draft failed validation:");
      errors.forEach((e) => console.log(`  - ${e}`));
      console.log("\nNo writes performed.");
      logError = errors.join("; ");
      await writeLog();
      process.exit(1);
    }
    ok(`Parsed draft: content/drafts/${categorySlug}/${entitySlug}.md`);
    warnings.forEach((w) => warn(w));
    const sectionCount = Object.keys(draft.sections).length;
    const sources = Array.isArray(draft.frontmatter.sources)
      ? draft.frontmatter.sources.length
      : 0;
    const rels = buildRelationships(draft);
    ok(`Validated schema (${sectionCount} sections, ${sources} sources, ${rels.length} proposed relationships)`);

    // 3a. Category resolution (operations §3): missing category = gate fail.
    const { data: category } = await supabase
      .from("categories")
      .select("id")
      .eq("slug", categorySlug)
      .single();
    if (!category) {
      bad(`Category "${categorySlug}" not found (categories are seeded by migration)`);
      logError = "category_not_found";
      await writeLog();
      process.exit(1);
    }

    // 3b. Existence + staleness
    const { data: existing } = await supabase
      .from("entities")
      .select("id, updated_at, publish_status")
      .eq("slug", entitySlug)
      .maybeSingle();

    if (existing && needsForce(existing.updated_at, flags.force)) {
      const days = Math.round(
        (Date.now() - new Date(existing.updated_at).getTime()) / 86400000,
      );
      bad(`Entity exists and was last updated ${days} day(s) ago.`);
      console.log("  Add --force if this update is intentional, or run with --diff to see changes first.");
      logError = "stale_without_force";
      await writeLog();
      process.exit(1);
    }
    ok(existing ? `Entity status: existing (${existing.publish_status})` : "Entity status: new (no existing row)");

    // 4. Floors (only when the entity already has components in Supabase)
    const { data: compRows } = await supabase
      .from("name_components")
      .select("component_type, status")
      .eq("entity_id", existing?.id ?? "00000000-0000-0000-0000-000000000000");
    const approvedByType: Record<string, number> = {};
    for (const row of compRows ?? []) {
      if (row.status === "approved") {
        approvedByType[row.component_type] = (approvedByType[row.component_type] ?? 0) + 1;
      }
    }
    const required = requiredTypes(String(draft.frontmatter.naming_pattern));
    const floors = checkFloors(approvedByType, required);
    if (!floors.ok) {
      bad("Component pool check failed");
      floors.failures.forEach((f) =>
        console.log(`  - ${f.type}: ${f.approved} approved (floor is ${f.floor})`),
      );
      console.log("\nNo writes performed. Review components before publishing.");
      logError = `floor_failed: ${floors.failures.map((f) => f.type).join(",")}`;
      await writeLog();
      process.exit(1);
    }
    ok(`Component pool: ${required.map((t) => `${approvedByType[t] ?? 0} ${t}`).join(", ")} (all approved ≥30)`);
    if (floors.childWarning) warn(floors.childWarning);

    const entityData = buildEntityData(draft, category.id);

    // --diff: field-by-field vs existing row
    if (flags.diff && existing) {
      const { data: row } = await supabase
        .from("entities")
        .select("*")
        .eq("id", existing.id)
        .single();
      console.log("\nField diff (draft vs database):");
      let changed = 0;
      for (const [key, value] of Object.entries(entityData)) {
        if (key === "category_id") continue;
        const dbValue = (row as Record<string, unknown>)[key];
        const a = JSON.stringify(value ?? null);
        const b = JSON.stringify(dbValue ?? null);
        if (a !== b) {
          changed++;
          console.log(`  ~ ${key}:`);
          console.log(`      db:    ${b?.slice(0, 100)}`);
          console.log(`      draft: ${a?.slice(0, 100)}`);
        }
      }
      if (changed === 0) console.log("  (no differences)");
    }

    if (flags.dryRun) {
      ok("Dry run: validation passed, nothing written.");
      logStatus = "success";
      await writeLog();
      return;
    }

    // 5-7. Atomic write with whole-transaction retry on transient errors only
    let result: { entity_id: string } | null = null;
    for (let attempt = 1; attempt <= 3; attempt++) {
      const { data, error } = await supabase.rpc("publish_entity", {
        p_entity_data: entityData,
        p_relationships: rels,
      });
      if (!error) {
        result = data as { entity_id: string };
        break;
      }
      if (!isTransientError(error) || attempt === 3) {
        bad(`Database write failed: ${error.message}`);
        logError = error.message;
        await writeLog();
        process.exit(1);
      }
      warn(`Transient error (${error.message}), retrying in ${RETRY_BACKOFF_MS[attempt - 1]}ms…`);
      await sleep(RETRY_BACKOFF_MS[attempt - 1]);
    }
    ok(`Database write succeeded (entity_id: ${result!.entity_id.slice(0, 8)}…)`);

    // 8. Revalidation: failure never rolls back the publish (§5)
    if (flags.skipRevalidate) {
      revalidationStatus = "skipped";
      warn("Revalidation skipped (--skip-revalidate)");
      logStatus = "success";
    } else {
      revalidationStatus = "failed";
      for (let attempt = 1; attempt <= 3; attempt++) {
        try {
          const res = await fetch(`${env.siteUrl}/api/revalidate`, {
            method: "POST",
            headers: {
              "content-type": "application/json",
              "x-revalidate-secret": env.revalidateSecret,
            },
            body: JSON.stringify({
              paths: [`/${categorySlug}/${entitySlug}`, `/${categorySlug}`],
            }),
          });
          if (res.ok) {
            revalidationStatus = "success";
            break;
          }
        } catch {
          // fall through to backoff
        }
        if (attempt < 3) await sleep(RETRY_BACKOFF_MS[attempt - 1]);
      }
      if (revalidationStatus === "success") {
        ok(`Revalidated /${categorySlug}/${entitySlug}`);
        logStatus = "success";
      } else {
        warn("Revalidation failed after 3 attempts.");
        console.log("  Page may serve stale content for up to 24 hours.");
        console.log(`  Run: npm run revalidate ${categorySlug}/${entitySlug}`);
        logStatus = "warning";
      }
    }

    await writeLog();
    const title = (draft.frontmatter.meta_title as string) ?? (draft.frontmatter.name as string);
    console.log(`\nPublished${logStatus === "warning" ? " with warnings" : ""}: ${title}`);
    console.log(`URL: ${env.siteUrl}/${categorySlug}/${entitySlug}`);
  } catch (err) {
    bad(`Unexpected error: ${(err as Error).stack ?? err}`);
    logError = String(err);
    await writeLog();
    process.exit(1);
  }
}

await main();

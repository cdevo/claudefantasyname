# Publish Script — Specification

**Lives in:** `/agent/src/publish.ts` (monorepo)
**Companion to:** schema-spec.md, agent-spec.md, operations.md

> **RECONCILIATION NOTE (2026-06-10):** The deltas in `operations.md` §3 supersede this doc where they overlap: paths, category resolution, floors, backfill moved into `publish_entity`, and frontmatter fields. The failure matrix, retry semantics, idempotency, and CLI output sections stand as written.

The publish script is the bridge between draft markdown files and the published website. It's a thin coordinator: parse → validate → write (in a transaction) → revalidate.

The script does NOT modify component status. Components are written by the agent during Phase 3 with `status='pending'` and transitioned to `approved`/`rejected` during human review. Publish reads component state but never changes it.

---

## 1. Invocation

```
npm run publish [category]/[entity] [flags]
```

Examples:
```
npm run publish dnd/elf
npm run publish tolkien/dwarf --dry-run
npm run publish elder-scrolls/argonian --force
npm run publish dnd/elf --diff
```

**Flags:**

| Flag | Behavior |
|------|----------|
| `--dry-run` | Parse, validate, report what would change, write nothing |
| `--diff` | Show field-by-field diff between draft and existing DB row |
| `--force` | Required when updating an entity row >24 hours old |
| `--skip-revalidate` | Write to DB but skip ISR revalidation call (debugging) |

---

## 2. Execution flow

```
1. Parse draft markdown file (frontmatter + body)
2. Validate parsed structure against expected schema
3. Check entity existence and staleness
4. Validate component pool meets floor (≥30 approved per required type)
5. Open Postgres transaction
6.   Call publish_entity(entity_data, relationships)
7. Commit transaction
8. Trigger ISR revalidation
9. Write entry to publish log
10. Exit with appropriate code
```

Each step has its own failure handling. Failures before step 5 produce no DB writes. Failures during steps 5-7 trigger transaction rollback and retry. Failures after step 7 produce warnings but the publish is considered successful (DB is canonical).

---

## 3. Failure handling matrix

| Stage | Failure mode | Behavior |
|-------|--------------|----------|
| **Parse** | Malformed YAML frontmatter | Fail at gate, no writes. Show line number and field. |
| **Parse** | Missing required frontmatter field | Fail at gate. Name the field. |
| **Parse** | Malformed markdown body | Warn but proceed (markdown is forgiving). |
| **Schema validation** | Required field missing | Fail at gate. Name the field. |
| **Schema validation** | Type mismatch | Fail at gate. Show expected vs received. |
| **Schema validation** | Gender/component coherence (e.g., supports_gender=false but gender_options has values) | Fail at gate. Explain the conflict. |
| **Entity existence check** | Entity exists, last updated >24h ago, no `--force` flag | Fail at gate. Tell user to add `--force` if intentional update. |
| **Component count check** | Approved component count < 30 for any required type | Fail at gate. Name the type, show actual count. |
| **Supabase write** | Network error | Retry (see section 4). |
| **Supabase write** | Constraint violation (e.g., foreign key) | Fail. Roll back transaction. Show constraint name. |
| **Supabase write** | RLS or auth error | Fail. Roll back. Indicates env or permissions issue. |
| **Revalidation** | API timeout | Retry 3x with exponential backoff. If still failing, warn and exit success. |
| **Revalidation** | API error | Same as timeout. |
| **Publish log write** | Filesystem or DB error | Warn but don't fail the publish. |
| **Unexpected exception** | Anything else | Log full trace. Exit non-zero. Roll back if mid-transaction. |

---

## 4. Transaction retry semantics

**The publish script retries the entire transaction**, not individual statements within it. This is the standard Postgres pattern — mid-transaction retry isn't natively supported, and trying to invent it produces inconsistent state.

**Retry policy:**

- Maximum 3 attempts
- Exponential backoff: 500ms, 1500ms, 4500ms
- Only retry on **transient** errors: network, connection reset, timeout, deadlock (Postgres error code 40P01), serialization failure (40001)
- Do NOT retry on **terminal** errors: constraint violation, foreign key violation, RLS denial, type mismatch
- Between retries, no partial state exists — the prior transaction was already rolled back by Postgres

**Implementation shape:**

```typescript
async function publishWithRetry(entityData, relationships, maxAttempts = 3) {
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      // Single transaction: function call wraps everything atomically
      const result = await supabase.rpc('publish_entity', {
        p_entity_data: entityData,
        p_relationships: relationships
      });
      if (result.error) throw result.error;
      return result.data;
    } catch (err) {
      if (!isTransientError(err) || attempt === maxAttempts) {
        throw err;  // Terminal or out of attempts; surface to caller
      }
      const backoff = 500 * Math.pow(3, attempt - 1);
      await sleep(backoff);
    }
  }
}

function isTransientError(err: any): boolean {
  const transientCodes = ['40001', '40P01', 'ECONNRESET', 'ETIMEDOUT'];
  return transientCodes.some(code =>
    err.code === code || err.message?.includes(code)
  );
}
```

The `publish_entity` Postgres function (defined in `schema-spec.md`) does the entire write inside one transaction implicitly. There's no need for explicit `BEGIN`/`COMMIT` in TypeScript — the function call is atomic.

---

## 5. Revalidation behavior

After successful DB write, the script POSTs to the website's `/api/revalidate` endpoint with the entity's path. The website handles the actual ISR revalidation via Next.js.

**Important: revalidation failure does NOT roll back the DB write.** Reasoning:

- The DB is canonical. If the entity is published in Supabase, it IS published, regardless of cache state.
- The ISR safety net (24-hour revalidation) means stale cache resolves on its own within a day.
- A separate `npm run revalidate [category]/[entity]` command exists for manual retry.

If revalidation fails after retries, the script:

1. Writes a warning to stdout: "DB write succeeded, but cache revalidation failed. Page may serve stale content for up to 24 hours. Run `npm run revalidate [path]` to retry."
2. Logs the failure to the publish log with `revalidation_status='failed'`
3. Exits with code `0` (success) — not because nothing went wrong, but because the canonical action (DB write) succeeded.

The `--skip-revalidate` flag exists for debugging this path.

---

## 6. Idempotency

Running publish twice on unchanged input is a safe no-op for the DB:

- The `publish_entity` function uses `INSERT ... ON CONFLICT DO UPDATE`, so the row state is identical after either one or two runs.
- Relationships are reconciled by delete-and-insert keyed on `surfaced_by='agent'`, so the relationships state is also identical.

The one non-idempotent action is revalidation — it always fires. This is intentional. Running publish twice intentionally is a valid way to force-refresh the cache.

---

## 7. CLI output

**Successful publish:**

```
$ npm run publish dnd/elf

✓ Parsed draft: drafts/dnd/elf.md
✓ Validated schema (12 sections, 4 sources, 8 proposed relationships)
✓ Component pool: 73 given_male, 71 given_female, 52 family (all approved)
✓ Entity status: new (no existing row)
✓ Database write succeeded (entity_id: a7c4...)
✓ Revalidated /dnd/elf
✓ Logged to publish_log

Published: D&D Elf Name Generator
URL: https://yoursite.com/dnd/elf
```

**Failed at gate (no writes):**

```
$ npm run publish dnd/elf

✓ Parsed draft: drafts/dnd/elf.md
✗ Component pool check failed
  - given_female: 22 approved (floor is 30)

No writes performed. Review components in Supabase before publishing.
```

**Update requiring --force:**

```
$ npm run publish dnd/elf

✓ Parsed draft: drafts/dnd/elf.md
✗ Entity exists and was last updated 6 days ago.
  Add --force if this update is intentional, or run with --diff to see changes first.
```

**Warning (success with revalidation failure):**

```
$ npm run publish dnd/elf

✓ Parsed draft: drafts/dnd/elf.md
✓ Validated schema
✓ Component pool: 73 given_male, 71 given_female, 52 family
✓ Database write succeeded
⚠ Revalidation failed after 3 attempts (timeout)
  Page may serve stale content for up to 24 hours.
  Run: npm run revalidate dnd/elf

Published with warnings.
```

---

## 8. Publish log

Every publish attempt writes a row to a `publish_log` table (or appends to a local file if you prefer; the table is recommended for queryability).

```sql
create table publish_log (
  id              uuid primary key default gen_random_uuid(),
  entity_slug     text not null,
  category_slug   text not null,
  action          text not null check (action in ('publish','dry_run','revalidate')),
  status          text not null check (status in ('success','warning','failed')),
  error_message   text,
  revalidation_status text check (revalidation_status in ('success','failed','skipped')),
  flags_used      jsonb,  -- {force: true, dry_run: false, ...}
  draft_hash      text,   -- content hash of the draft file at publish time
  created_at      timestamptz default now()
);

create index publish_log_entity_idx on publish_log(entity_slug, created_at desc);
create index publish_log_created_idx on publish_log(created_at desc);
```

The `draft_hash` lets you correlate a published version with the exact draft file content, useful for "what was deployed when" audits.

---

## 9. What publish does NOT do

Explicit non-responsibilities, to prevent scope creep:

- Does NOT modify `name_components.status`. Components are flipped during review via Supabase table editor or admin UI, never by publish.
- Does NOT generate or modify name components. That's the agent's job.
- Does NOT edit the draft markdown file. Drafts are immutable inputs to publish.
- Does NOT generate sitemap. The sitemap route reads from Supabase and is regenerated at request time (or via the website's ISR for `/sitemap.xml`).
- Does NOT handle authentication. Single-user system; whoever can run the script can publish.

---

## 10. Edge cases worth knowing

**Empty rejected pile.** A draft can be published with some components marked `rejected` — those just don't count toward the floor. No special handling needed.

**Mixed pending and approved.** If some components are still `pending` (not yet reviewed), they exist in the DB but are invisible to the website. The publish succeeds as long as `approved` meets the floor. The pending components can be reviewed later without re-running the agent.

**Re-publishing after component additions.** Adding more components to a published entity (via curation, approving previously-pending components) does NOT require running publish. The website composition query reads live status from Supabase. The new approved components appear in name generation immediately.

**Deleting a published entity.** Not handled by publish. To unpublish: set `publish_status='archived'` in Supabase directly. The website's queries already filter to `'published'`. Archived entities stay in the DB for audit.

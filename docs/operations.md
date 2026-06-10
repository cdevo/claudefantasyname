# Operations — Workflow, Curation, Publish, Trust

**Lives in:** `/docs` · **Companion to:** agent-spec.md, draft-format.md, publish-script.md, schema-spec.md v3

Everything between "the agent finished" and "the page is live and measured."

---

## 1. The loop

1. `npm run agent <category>/<entity>` (overnight is fine) → components land in Supabase as `pending`; draft lands in `/content/drafts/`.
2. **Curate components** in `/admin/curate/[entity]` (§2) until each required type meets its floor.
3. **Edit prose** in the draft file (any editor, or Claude Code) per `writing-style.md`.
4. **Preview** at `/preview/[slug]` (prose from the local file, components live from Supabase).
5. Commit the draft. `npm run publish <category>/<entity>` (§3). Page is live in seconds.
6. `npm run export` (§4). Glance at analytics weekly (§7) to pick the next entity.

## 2. Curation UI — `/admin/curate/[entity]`

The throughput tool. A curation session for one entity (~200–400 pending components) should take 20–40 minutes; the design priority is keyboard speed.

- **Auth:** a `/admin/login` form checks `ADMIN_PASSWORD` (server env) and sets a signed httpOnly cookie; middleware guards all `/admin/*` routes. `noindex`, `force-dynamic`. All reads/writes server-side via the service role.
- **Layout:** header shows per-type counts (`pending / approved / rejected`, floor indicators); main pane is a focused list of pending components, filterable by type and gender, one highlighted "current" card.
- **Card:** value (display font, large), pronunciation and meaning as inline-editable fields, gender, length bucket, `judge_reason` as muted context.
- **Keyboard:** `j/k` or arrows to move · `A` approve · `R` reject · `E` edit pronunciation/meaning (Enter saves) · `U` undo last action · `Shift+click` range-select with bulk approve/reject buttons.
- **Writes:** status flips set `reviewed_at`; rejects may attach a quick-tag `rejection_reason` (off-pattern / too similar / wrong vibe / other). Inline pronunciation/meaning edits write directly to the row — fixing is faster than rejecting.
- **Audio check:** each card's pronunciation has the same speaker button as the public site, so respellings get verified by ear during review.

## 3. Publish — deltas to publish-script.md

`publish-script.md` remains the detailed reference (flags, failure matrix, retry semantics, idempotency, CLI output) **with these v3 deltas**:

- Runs from `/agent`; reads `/content/drafts/[category]/[entity].md` (folder path, not a repo).
- **Category resolution:** before calling `publish_entity`, resolve the draft's `category_slug` to `category_id` via lookup; missing category = fail at the gate (categories are seeded by migration, schema-spec §4).
- **Floors:** ≥30 approved per type required by `naming_pattern`; ≥20 approved `child` components if child mode is to be offered (child is an optional mode, so it gates the toggle, not the publish).
- Relationship **backfill now happens inside `publish_entity`** (schema-spec §2); the script no longer needs a separate step.
- Frontmatter no longer contains `supports_subfaction`/`subfaction_label`; validation drops those checks.
- Logs to `publish_log` per schema-spec §1.6.

## 4. Backup / export

`npm run export` (in `/agent`) dumps `entities`, `name_components`, and `entity_relationships` to `/content/backups/<YYYY-MM-DD>/*.json` and the operator commits them. Run after every curation session — the curated pool is the project's most valuable asset and `/content` is its version history. Additionally enable Supabase point-in-time recovery if on a paid plan.

## 5. Trust / E-E-A-T content

- **`/about`:** who runs the site (name, short bio, why fantasy names) and a **methodology section**: researched from canonical sources, names generated to documented lore rules, **every name reviewed and approved by a human before it can appear**, citations inline. This is the moat made visible.
- **Byline component** on every entity page: "Researched & curated by <name> · Reviewed <last_reviewed_at>". Links to `/about`.
- Footer links: About, Contact (mailto is fine for v1), Privacy.

## 6. Legal

Footer disclaimer (every page):

> <Site name> is an independent fan resource. It is not affiliated with, endorsed by, or sponsored by Wizards of the Coast, the Tolkien Estate, ZeniMax/Bethesda, Blizzard Entertainment, or any other rights holder. All trademarks are the property of their respective owners. Generated names are original creations.

Trademarks appear only nominatively ("D&D Elf Name Generator"). No franchise logos or artwork. Input-side rule (no stored verbatim canonical lists) per PRD §8 / agent-spec §6.

## 7. Analytics

- **Vercel Analytics:** enable on the project; zero config.
- **Search Console:** verify the domain, submit `/sitemap.xml` at launch.
- **Weekly ritual (15 min):** GSC → Queries and Pages → note which entities draw impressions and which queried entities don't exist yet → that's the agent queue for the week. Check CWV report monthly.

## 8. Revalidation

`/api/revalidate` requires header `x-revalidate-secret: $REVALIDATE_SECRET`; the publish script sends it. Manual retry: `npm run revalidate <category>/<entity>`.

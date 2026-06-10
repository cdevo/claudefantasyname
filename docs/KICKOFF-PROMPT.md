# KICKOFF PROMPT — paste this into Claude Code at the repo root

You are building the Fantasy Name Generator project ("The Night Atlas" is the working title; the final site name is a `SITE_NAME` config constant the operator will confirm before launch). The documentation in `/docs` is the source of truth. Work autonomously; the only mandatory human gates are listed at the bottom.

## Step 0 — Repository and documentation reconciliation (do this first)

1. Create the monorepo layout: `/web`, `/agent`, `/content`, `/docs`. Move all spec documents into `/docs`. Place `night-atlas-mockup.html` at `/docs/reference/` — it is the **visual reference** for the experience layer (behaviors and feel); production code is built from the specs, not copied from the mockup.
2. The following docs are **current and authoritative as written**: `PROJECT-OVERVIEW.md`, `PRD.md` (v4), `schema-spec.md` (v3), `agent-spec.md`, `composition-spec.md`, `operations.md`, `pages-and-generator-spec.md`, `experience-spec.md`, `design-tokens.md`, `home-page-spec.md`, `writing-style.md`, `draft-format.md`, `judge-prompt.md`, `publish-script.md`.
3. **Delete** (or move to `/docs/archive/`): `CONTEXT-drafts.md`, `CONTEXT-agent.md`, `CONTEXT-web.md`, `elf-entity-record.md`, `BUILD-HANDOFF.md` if present, and any older PRD/schema versions. They contain superseded decisions (three repos, Opus 4.7, subfaction filters, verbatim canonical name lists).
4. Apply these edits to the lightly-revised docs:
   - **judge-prompt.md:** the judge runs on `claude-sonnet-4-6` (operator override 2026-06-10; Haiku is never used) as a separate API call with a cached prefix (never as a turn inside the generation conversation). The judge evaluates the name only, not pronunciation or meaning. §5's canonical example lists are capped at 8 per component type (agent-spec.md §6). Everything else stands.
   - **publish-script.md:** apply the deltas in `operations.md` §3 (paths, category resolution, floors, backfill moved into `publish_entity`, frontmatter fields). The failure matrix, retry semantics, idempotency, and CLI output sections stand as written.
   - **draft-format.md:** drafts live at `/content/drafts/[category]/[entity].md` (folder, not a repo). Remove `supports_subfaction`/`subfaction_label` from frontmatter examples. Add to §3.8: `generation_rules` must never contain verbatim canonical name lists; a maximum of 8 representative canonical examples may appear (agent-spec.md §6).
   - **home-page-spec.md:** stack references update to Next.js 16. The "recently added" zone is built but rendered only when ≥10 entities are published (display condition, not deferral). The featured-generator zone ships in v1. The hero and scroll behavior are extended by `experience-spec.md` §2.1, which governs where they overlap.
   - **pages-and-generator-spec.md:** §2.3 and §9 are superseded by PRD §5 — audio pronunciation, save, and share are all v1. The Name Spotlight (experience-spec §4.2) is the expanded-card interaction referenced in §2.3. Implement per PRD §5 + experience-spec §4.
   - **PROJECT-OVERVIEW.md:** update the "Where to look" doc map to the list in item 2 above.
5. Initialize git, commit the reconciled state.

## Step 1 — Foundations (`/web` + Supabase)

1. Scaffold Next.js 16 (App Router, TypeScript strict, Tailwind) in `/web`. Configure Vercel deployment with root directory `/web`.
2. Write Supabase migrations from `schema-spec.md` v3 exactly: five tables + `publish_log`, the `publish_entity` function (with relationship backfill), all indexes, **RLS policies**, and the category seed migration. Schema-spec is canonical; ask before any deviation.
3. Implement design tokens in `globals.css` per `design-tokens.md`; load fonts via `next/font/google`; shared Header/Footer/Nav (footer is "the Campfire" per experience-spec §2.1, with the legal disclaimer from operations §6).
4. **Experience layer foundation** per `experience-spec.md`: install GSAP + ScrollTrigger and Motion; build the particle canvas, the motion system (§3, including the reduced-motion and mobile tiers as first-class targets), and the coded art fallbacks (§6.7). Every art slot loads from `/web/public/realms/<realm>/` with a CSS fallback so operator-supplied PNGs slot in later with zero code changes.
5. Build the names API per `composition-spec.md`.
6. Build the entity page, category page, and the shared generator widget per `pages-and-generator-spec.md` + PRD §5 + experience-spec §2.2–2.3 and §4: responsive name sizing, pronunciation visible, audio button, meaning on hover/tap, the **Generate ritual** (≤550ms, interruptible, garnish on instantly-rendered results), the **Name Spotlight with the pronunciation constellation**, lock-pinning, save-to-Satchel, share. Six realm frames and scene bands use fallbacks until art arrives.
7. Build the home page per `home-page-spec.md` + experience-spec §2.1 (hero video as base layer + foreground silhouette + particles; diorama category cards; the Descent scroll; Campfire footer). Add sitemap, robots.txt, JSON-LD (WebSite+SearchAction on home; Article+BreadcrumbList on entities), the `/list` share page (noindex), the `/saved` Satchel page, and the `/404` Uncharted page.
8. Secured `/api/revalidate` (shared secret header).

## Step 2 — Hand-build entity #1 (validation gate)

Manually populate Supabase (one category, one entity, ~40 components per required type with pronunciation and meaning, statuses approved) and one draft file. Verify: rendering, composition variety, locks, child mode, name sizing at extremes (3-letter and 25-character names), the Generate ritual, the Spotlight constellation synced to audio, save/share, the reduced-motion static branch, and Core Web Vitals **with the experience layer enabled** (experience-spec §7 budgets). **Human gate: show the rendered page before proceeding.**

## Step 3 — Review workflow (`/agent` tooling + `/web` admin)

1. Draft parser + validation gates per `draft-format.md` §5 and the publish flow per `operations.md` §3 (category resolution, floors, idempotency, retry, log).
2. Preview route `/preview/[slug]` (prose from local file, components from Supabase, service-role server-side).
3. Admin curation UI per `operations.md` §2 (password-protected, keyboard-driven, inline pronunciation/meaning edit, per-card audio check).
4. `npm run export` backup per `operations.md` §4.
5. Test suite (Vitest): draft parser, publish gates, composition (filters, locks, diversity, child mode), judge-response parser, and an RLS test proving the anon key cannot read pending/rejected components.

## Step 4 — Agent pipeline (`/agent`)

Build per `agent-spec.md`: single `claude-opus-4-8` conversation, five phases, progressive Supabase writes, deterministic validators (including canonical exact-match and pronunciation sanity), separate `claude-sonnet-4-6` judge with cached prefix, copyright hygiene rules, `agent_runs` logging, resume-from-phase, $15 cost hard-stop. Run it on 3 entities. **Human gate: prose and component review of those 3 against `writing-style.md` before scaling.**

## Step 5 — Launch readiness

About/methodology page + author byline + footer disclaimer per `operations.md` §5–6; Vercel Analytics; Search Console verification + sitemap submission; accessibility/contrast pass; Lighthouse CI on home + one entity page per experience-spec §7 (a CWV regression fails the build); publish to 10 entities; verify the launch criteria in PRD §10.

## Standing rules

- Schema changes require asking first. Everything else: decide and proceed, noting decisions in commit messages.
- Never commit secrets. Env vars: `ANTHROPIC_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `REVALIDATE_SECRET`, `ADMIN_PASSWORD` (server-only); `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` (public). `SITE_NAME` as a config constant.
- The public site reads with the anon key under RLS only. The service key never reaches the browser.
- Experience-spec §7 performance budgets and the reduced-motion/mobile tiers are binding, not aspirational. Animations are garnish on instantly-rendered content; the generator must never feel slower because of them.
- Art never blocks the build: fallbacks first, PNGs slot in later (experience-spec §6.7).
- Follow `writing-style.md` for any user-facing prose you write.
- Human gates: end of Step 2, middle of Step 4. Otherwise proceed autonomously.

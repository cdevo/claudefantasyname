# START HERE — Operator Checklist

You're one paste away from building. This page is for you, not for Claude Code.

## 1. Set up the project folder

Create an empty folder. Into it, copy:

- **The 10 finalized docs** from this bundle: `KICKOFF-PROMPT.md`, `PROJECT-OVERVIEW.md`, `PRD.md`, `schema-spec.md`, `agent-spec.md`, `composition-spec.md`, `operations.md`, `pages-and-generator-spec.md`, `experience-spec.md`, plus `night-atlas-mockup.html`.
- **Your six surviving originals**: `design-tokens.md`, `home-page-spec.md`, `writing-style.md`, `judge-prompt.md`, `publish-script.md`, `draft-format.md`.
- The old files (CONTEXT ×3, old PRD/schema, elf sample) can come along too — Claude Code archives them automatically in its first step.

## 2. Accounts and keys (15 minutes, do before kicking off)

- **Supabase:** create a project; note the project URL, the anon key, and the service-role key.
- **Vercel:** account ready (Claude Code will configure the deploy).
- **Anthropic:** API key with billing enabled (expect ~$3–8 per entity generated).
- **Domain:** see the open decision below.

## 3. Kick off

Open Claude Code in the project folder and paste the full contents of `KICKOFF-PROMPT.md`. That's it. It reconciles the docs, builds in order, and stops only at the two human gates.

## 4. Your jobs from here

1. **Gate 1:** when entity #1 is hand-built, look at the rendered page. Approve or correct.
2. **Gate 2:** when the agent has produced 3 entities, read the prose against `writing-style.md` and skim the component pools. This is where the product's quality is actually decided.
3. **Curation rhythm:** for each entity after that — approve names in the admin UI (20–40 min), tweak prose, publish, run the export backup.
4. **Art, on your schedule:** generate the launch-tier assets (~44 small files) per `experience-spec.md` §6 — strict palette, the prompt template, the pixelization pipeline. Drop finished PNGs into `/web/public/realms/<realm>/`. **Art never blocks the build**; the site looks finished on fallbacks (the mockup proves it).
5. **Weekly, post-launch:** 15 minutes in Search Console per `operations.md` §7 — the data picks your next entities.

## 5. The one open decision

**Site name and domain.** "The Night Atlas" is the working title baked in as a one-line `SITE_NAME` constant — keep it if the domain's available, or swap it any time before launch. Everything else is decided.

## 6. If something feels off mid-build

Claude Code is instructed to ask before any schema change and to decide everything else itself. If an output looks wrong, point it at the relevant spec section — the specs are written to be the tiebreaker.

# Project Overview — Fantasy Name Generator

**Purpose:** the north star. Read this first in any session. It explains what we're building, what makes it different, and how the pieces fit. Detailed specs live in `/docs`.

**One product, one PRD.** This is a single project with several parts, not several projects. The website and the generation pipeline are two organs of one body.

---

## What we're building

A fantasy name generator site that beats the competition on three things: the names are authentic to their source, the guides are actually worth reading, and a handful of features nobody else does well. The visitor is someone mid-way through building a character, a new D&D player or a writer or a gamer, who wants a name that fits the world and a little lore to back it up, fast, without wading through a content farm.

---

## What makes it different

Three layers.

**Felt by the visitor.** Every generated name comes with a pronunciation, spelled out and spoken aloud, and a real meaning. You can save and share a list of names you like. The generator is a pleasure to use: lock the names you want and reroll the rest, filter by gender and length, and names always look right because they size themselves to fit (a short name reads big, a long double-barreled name shrinks to fit, nothing spills over its box).

**Under the hood (the moat).** A real person reviews and approves every single name before it goes live. The guides are written to a strict style that strips out the usual tells of AI slop.

**Around it all (trust).** An about page, a named author, and a clear "how we make these," so both Google and readers treat it as a credible site rather than a churn farm.

---

## How the name generator actually works

There are two different generators, and neither runs an AI when a visitor clicks the button.

**1. The component creator (the agent).** Runs once per entity, ahead of time, in the background. Uses Claude to research the lore and invent a large pool of name *pieces* (given names, family names, and so on), writing them to the database as `status='pending'`. A human approves them. This is the slow, AI-powered, expensive work, and it happens before anyone visits. It also produces each name's pronunciation and meaning.

**2. The live assembler (in the website).** When a visitor clicks Generate, it does *not* call an AI. It pulls the already-approved pieces from the database, snaps them together per the entity's `naming_pattern` (e.g. `{given} {family}`), applies filters, samples for variety, and returns names in milliseconds.

Why it's built this way: a live AI call per click would be slow, cost money each time, and surrender quality control. Pre-generating and curating the pieces once makes the live generator instant, free to run, fully controlled (only approved pieces ever appear), and wildly varied from a small stored set. It also makes lock-and-reroll trivial.

---

## The pieces

A single repository (monorepo) with clear folders, plus one shared database.

- **`/web`** — the public Next.js site. Contains the live assembler (the `/api/names` endpoint and composition logic), all pages, the preview route, and the Supabase schema migrations.
- **`/agent`** — the background pipeline that researches entities, invents and judges name components, drafts guides, and runs the publish step.
- **`/content`** — markdown draft files, one per entity. Guide prose plus a component summary, *not* the full component pool.
- **`/docs`** — all specs (PRD, schema, page and generator spec, writing style, judge prompt, publish script, design tokens, home page).
- **Supabase** — the single source of truth. Categories, entities, name components (with a `status` field), relationships, and run logs. The full component pool lives here.

---

## The content loop

Research, curate, publish, serve, measure, repeat.

1. The agent researches an entity, generates components (with pronunciation and meaning) into the database as `pending`, and drafts the guide into `/content`.
2. You edit the prose for voice and accuracy, and approve or reject the names in a simple admin tool.
3. Publishing pushes the entity live and refreshes its cache within seconds.
4. The website reads from the database and composes names on the fly, only ever showing `approved` ones.
5. Analytics and Search Console show which entities people actually search for and use, which decides what you build next.

The database is canonical at every step: the agent writes to it, you curate inside it, the site reads from it.

---

## The pages

Three page types share one generator widget and one header and footer.

- **Home** — hero, search box, and a grid of the six categories.
- **Category** (e.g. `/dnd`) — a generator at the top with a selector to switch which race you're generating, then a grid linking to every generator in the category.
- **Entity** (e.g. `/dnd/elf`) — the generator front and center, the full guide below it, and a clickable table of contents down the side.

The generator is always at the top. The guide is optional; you can generate names and leave without scrolling.

---

## How we build it

Build one entity end to end first to prove every layer works, then scale. Every entity is human-reviewed before publishing. Launch once roughly ten solid pages are live, fast, and indexed.

---

## In and out of scope for v1

**In:** the three felt differentiators (pronunciation, meaning, save/share), the quality moat (human curation, anti-slop guides), trust signals, analytics and Search Console, accessibility, and tests for the publish and composition logic.

**Out (to protect the launch timeline):** user accounts and logins, an autonomous daily page-creation agent, extra franchises (Pokémon, anime, and so on), multi-language, and a native mobile app. These are new builds stacked on top, not improvements to what we're building.

---

## Where to look

- `docs/PRD.md` — full product requirements (v4)
- `docs/schema-spec.md` — the database (v3, the contract everything shares)
- `docs/agent-spec.md` — the generation pipeline (five phases, judge, validators)
- `docs/composition-spec.md` — the names API (filters, locks, diversity, child mode)
- `docs/operations.md` — curation UI, publish flow deltas, export, legal, SEO rhythm
- `docs/pages-and-generator-spec.md` — entity page, category page, generator widget
- `docs/experience-spec.md` — motion system, art slots and fallbacks, performance budgets
- `docs/writing-style.md` — voice rules for the guides (load-bearing)
- `docs/judge-prompt.md` — how name components are judged (load-bearing)
- `docs/publish-script.md` — how an entity goes live
- `docs/draft-format.md` — draft markdown frontmatter and sections
- `docs/design-tokens.md` — colors, type, spacing, motion
- `docs/home-page-spec.md` — the home page
- `docs/reference/night-atlas-mockup.html` — visual reference for the experience layer (feel, not code)

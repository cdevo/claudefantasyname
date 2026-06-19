# Pages & Generator — Specification

**Lives in:** `/web` (monorepo)
**Companion to:** design-tokens.md, home-page-spec.md, schema-spec.md, experience-spec.md

> **RECONCILIATION NOTE (2026-06-10):** §2.3 and §9 are superseded by PRD §5 — audio pronunciation, save, and share are all **v1**. The Name Spotlight (experience-spec §4.2) is the expanded-card interaction referenced in §2.3. Implement per PRD §5 + experience-spec §4.

This specifies the shared name-generator widget and the two templated page types that use it: the **entity page** (`/[category]/[entity]`) and the **category page** (`/[category]`). The home page is specified separately in home-page-spec.md.

Both page types lead with the generator. Guide content sits below it and is optional reading. All styling references design-tokens.md; this document does not redefine colors, type, spacing, or motion.

---

## 1. Shared principles

- **Generator first, on both page types.** A visitor can produce names without scrolling.
- **Content is optional.** The guide lives below the fold and never gates the generator.
- **Sleek and restrained.** The generator is the focus; controls are compact, not a form wall.
- **One generator component.** The same widget powers both pages. The category page adds an entity selector (section 2.6).
- **Server-rendered for SEO.** Initial names render server-side and read correctly without JavaScript. JS only enhances.
- **Shared layout.** All pages import Header, Footer, and Nav (architecture rule). No custom layouts.

---

## 2. The generator widget

### 2.1 Anatomy

Top to bottom inside the widget card:

1. **Title row** — the page H1 (entity pages) or the entity selector (category pages, section 2.6).
2. **Controls row** — filter pills plus the Generate button.
3. **Names area** — a responsive grid of name cards.
4. **Footer row** — "Generate more" and, later, "View saved".

### 2.2 The name display (responsive sizing)

This is the core requirement: long names must never overflow their container, and short names must never look lost in a large box.

- Each name sits in a **name card of consistent height**. The name text auto-sizes to fill the card.
- **Baseline (server-render / no-JS):** font-size uses CSS `clamp()`, scaled against the card width and the name's character length, so server-rendered names already look right before hydration. Single line preferred; names wrap to a **maximum of two lines**, never more, never overflow.
- **Enhancement (on hydration):** a lightweight fit-pass measures each rendered name and adjusts its font-size between a min and a max so short names render large and long names shrink to stay legible and contained.
- **Range:** roughly `--text-lg` (floor) to `--text-4xl` (ceiling); final values tuned in build. Use `--font-display`, `--highlight-cyan`, and `--glow-cyan-soft` per the "Name display" token.
- **Multi-part names** (given + family) are fitted as one string; wrapping breaks between name parts, never mid-word.
- **Performance:** the fit-pass is batched, runs on each generate and on resize (debounced), and is skipped gracefully if JS is unavailable.

### 2.3 The name card

Each card shows:

- **The name**, auto-sized, primary element.
- **Pronunciation respelling** directly beneath, small and muted (e.g., "ay-LIN-druh"). **Visible by default** — this is a headline differentiator. (Audio playback is a later addition; the respelling ships in v1.)
- **Meaning** revealed on hover (desktop) or tap (mobile) so the default view stays sleek (e.g., "evokes starlight").
- **Card actions** as small icon buttons (appear on hover on desktop, always visible on mobile):
  - **Copy** — copies the name; shows a brief confirmation.
  - **Lock** — pins the name so "Generate more" keeps it and rerolls the rest.
  - **Favorite/Save** — adds to a saved list. *v1.5 fast-follow.* Design the affordance now; in v1 the button may be hidden or disabled if save isn't built yet.
- Styling per the `.generated-name` token (`--bg-surface`, `--radius-sm`/`--radius-md`, subtle border, cyan glow on hover).

### 2.4 Controls (filters + generate)

- Compact, ideally a single row; wraps on mobile.
- **Gender** — pill toggles (Any / Male / Female / Neutral). Shown only if `supports_gender`; options come from `gender_options`.
- **Length** — pills (Any / Short / Medium / Long), from `length_options`.
- **Entity-specific toggles** — e.g., a "Child name" toggle for elves (the alternate-name mode from the manifest probe). Driven by entity config.
- **No subrace filter.** Per the manifest decision, subraces are separate entities, not a filter.
- **Generate button** — primary CTA, magenta with glow per the `.generate-button` token.
- Changing any filter re-queries and replaces the current batch.

### 2.5 Generate / reroll behavior

- **Initial load:** 12 server-rendered names on an entity page (tune the count in build).
- **"Generate more":** fetches a fresh batch from `/api/names/[entity_id]`. The API is stateless; the client keeps a **seen-set** so names don't repeat within a session. Diversity sampling and lock handling live in the composition spec.
- **Lock-and-reroll:** locked names persist across rerolls; unlocked names are replaced.
- **Replace, not append:** a new batch replaces the unlocked names (keeps the view tidy and the page light).
- **Batch size:** 12 per fetch (tune).

### 2.6 Category-page mode: the entity selector

On category pages the widget gains an **entity selector**:

- Tabs on desktop when the category has few entities; a dropdown when it has many. Defaults to the category's featured/top entity (by `display_order`).
- Selecting an entity re-queries that entity's pool and swaps the filters to that entity's config (gender options, length, toggles can differ).
- Each option can carry a small "full guide →" link to `/[category]/[entity]`, so the selector doubles as discovery and routes intent toward specific entity pages.
- **Server-render default:** the featured entity's names render server-side.

### 2.7 States

- **Loading:** skeleton name cards (not a spinner), so layout stays stable (protects CLS).
- **Empty** (a filter combo yields nothing): a friendly message plus a "clear filters" action. Rare, since the 30-approved-per-type floor prevents most cases.
- **Error** (API fails): an inline message plus retry. The server-rendered initial names stay visible, so the page is never blank.
- New batches are announced to screen readers via `aria-live="polite"`.

---

## 3. Entity page (`/[category]/[entity]`)

Top to bottom:

1. **Header / nav** (shared).
2. **Hero zone (compact):** the H1 (e.g., "D&D Elf Name Generator") and one supporting sentence. Kept tight so the generator sits at or near the top of the fold.
3. **Generator widget** (section 2).
4. **Guide** (section 5) with the side table of contents.
5. **Related generators** — from accepted `entity_relationships`, auto-linked.
6. **Sources** — rendered per `citations_render_mode`.
7. **Footer** (shared).

**SEO:** H1 present and keyword-aligned; metadata from the entity's fields; JSON-LD from `structured_data`; initial names server-rendered and indexable.

---

## 4. Category page (`/[category]`)

Top to bottom:

1. **Header / nav** (shared).
2. **Hero zone (compact):** H1 (e.g., "Dungeons & Dragons Name Generators") and one sentence.
3. **Generator widget in category mode** (section 2.6) — entity selector, defaulting to the featured entity.
4. **Entity grid** — cards linking to each entity page in the category. This is the main browse surface, using the same card pattern as the home page's category cards but at the entity level. Responsive grid per tokens (1 / 2 / 3 / 4 columns by breakpoint).
5. **Optional category prose** (`categories.description_md` / `hero_copy_md`), below the grid. Omitted if empty.
6. **Footer** (shared).

The category generator's primary job is immediate value plus discovery (via the selector). The entity grid below it is the main navigation for the category.

---

## 5. The guide and table of contents

- Renders `entities.sections` (an ordered jsonb array of `{heading, body_md}`) in order, skipping empty bodies. The first element may be a headingless **lede** rendered above the first heading (and feeding the hero subtitle); every other section renders its `## heading` as an H2.
- **Human-readable, free-form headings** written by the author ("How to Create a Drow House Name") — no longer a fixed snake_case list. Anchor ids are slugified from headings and de-duped so deep links stay unique.
- Reading column constrained to ~`70ch` (`.guide-content`), `--font-body`, `--leading-relaxed`.
- Rendered via `react-markdown` with auto-linking for internal entity references.
- **Table of contents (desktop):** a sticky sidebar listing only the populated sections. Clicking scrolls smoothly to the section (respecting reduced-motion); a scroll-spy highlights the current section. The ToC sits beside the guide column, not overlapping the generator.
- **Table of contents (mobile):** collapses to a "Jump to section" dropdown or accordion pinned at the top of the guide. No sidebar on mobile.
- Each section heading carries an anchor id for deep-linking.
- Desktop layout below the generator is `[ ToC sidebar | guide column ]`; mobile is a single column with the jump menu.

---

## 6. Mobile behavior

- Generator full-width; controls wrap; name grid 1–2 columns.
- Name card actions are always visible (no hover) as proper tap targets.
- Category entity selector becomes a dropdown, not tabs.
- ToC becomes the jump menu at the top of the guide.
- Order is unchanged: generator first, guide below.

---

## 7. Accessibility

- All controls keyboard-operable, with visible focus rings (`--border-highlight`).
- Name list announces new batches via `aria-live="polite"`; cards are keyboard-reachable; copy / lock / favorite buttons have `aria-label`s.
- **Contrast check:** verify the muted tokens used for the small pronunciation and meaning text (e.g., `--text-muted` on `--bg-night`) meet WCAG AA. Bump the value if they fall short.
- Respect `prefers-reduced-motion`: disable the name-appear animation and smooth-scroll.
- Real `<a>` tags for entity links and ToC anchors (SEO and accessibility).

---

## 8. Performance

- Server-render the initial names; the fit-pass JS is lightweight and deferred.
- Skeletons hold layout to keep CLS under 0.1.
- Category illustrations and any below-generator imagery are lazy-loaded.

---

## 9. Open / deferred

- **Saved names + shareable list:** the favorite affordance is designed in; the feature itself is a v1.5 fast-follow.
- **Audio pronunciation:** later. The respelling ships in v1.
- **Category default entity:** reuse the home page's featured-entity mechanism, or fall back to `display_order`.

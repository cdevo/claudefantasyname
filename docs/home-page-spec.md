# Home Page — Specification

**Lives in:** `/web` (monorepo)
**Companion to:** design-tokens.md, experience-spec.md

> **RECONCILIATION NOTE (2026-06-10):** Stack references update to Next.js 16. The "recently added" zone is built but rendered only when ≥10 entities are published (a display condition, not a deferral). The featured-generator zone ships in v1. The hero and scroll behavior are extended by `experience-spec.md` §2.1, which governs where they overlap.

The home page is bespoke and hand-coded. It does not use the templated category or entity page structure. This document specifies its layout, content, and behavior.

---

## 1. Layout overview

Six zones, top to bottom:

```
┌────────────────────────────────────────────────┐
│ TOP NAV (persistent across all pages)          │
├────────────────────────────────────────────────┤
│                                                │
│ ZONE 1: HERO                                   │
│ (video bg, wordmark, tagline, search,          │
│  quick-link chips)                             │
│                                                │
├────────────────────────────────────────────────┤
│ ZONE 2: CATEGORY GRID                          │
│ (six category cards w/ entity deep-links)      │
├────────────────────────────────────────────────┤
│ ZONE 3: FEATURED GENERATOR                     │
│ (one entity, full widget embedded)             │
├────────────────────────────────────────────────┤
│ ZONE 4: VALUE PROP STRIP                       │
│ (three short sections, trust signals)          │
├────────────────────────────────────────────────┤
│ ZONE 5: RECENTLY ADDED                         │
│ (horizontal strip, 6-8 entities by updated_at) │
├────────────────────────────────────────────────┤
│ ZONE 6: FOOTER                                 │
│ (sitemap, about/contact/privacy)               │
└────────────────────────────────────────────────┘
```

**Layout rule:** the category grid sits directly under the hero. No marketing copy or value prop content between the hero and the primary navigation surface. Users arrived wanting an entity; show them entities first.

---

## 2. Top navigation (persistent)

This nav appears on every page, not just home. Specified here because home is where users see it first.

**Desktop:**

```
┌────────────────────────────────────────────────────────────┐
│ [Wordmark]    Categories ▾                      [🔍]       │
└────────────────────────────────────────────────────────────┘
```

- **Wordmark (left).** Links to home. Display font, magenta accent or cyan highlight. ~32px height.
- **Categories dropdown (center-left).** Hover or click reveals dropdown panel with six categories. Each category shows 3-5 of its top entities as direct links. Width: ~600-800px when open.
- **Search icon / expandable search (right).** Click to expand to a search input. Search is entity autocomplete — typing "drow" surfaces the Drow entity link.
- **No links for blog/about/contact in primary nav.** Those go in footer. Primary nav is for getting users to generators.

**Mobile:**

- Wordmark left, hamburger right.
- Hamburger opens full-screen overlay showing all six categories with their nested entities. Search input pinned at the top of the overlay.

---

## 3. Zone 1: Hero

**Desktop height:** ~60vh (480-700px depending on viewport).
**Mobile height:** ~40vh, static image replaces video.

**Background:** locked video (cyan/magenta nighttime magical vista). Looping seamlessly. ~2MB MP4 with WebM fallback. Attributes: `autoplay`, `muted`, `playsinline`, `loop`. Mobile and `prefers-reduced-motion: reduce` get a static image fallback (single frame from the video).

**Overlay gradient:** bottom of video has a subtle dark gradient (`linear-gradient(180deg, rgba(10,14,42,0) 0%, rgba(10,14,42,0.3) 60%, rgba(10,14,42,0.8) 100%)`) to ensure text readability where overlaid.

**Content centered over video:**

1. **Wordmark / site title.** Large display-font headline. Could be just the site name, or a short tagline. Token: `--text-6xl` desktop, `--text-4xl` mobile. Subtle cyan glow.

2. **One-line tagline.** Below wordmark. ~24px desktop, ~18px mobile. Body font, slightly muted. Something like "Authentic names for every world you build." Tone: confident, not breathless.

3. **Search input.** Prominent. Magenta-accented border or subtle glow. Placeholder: "Search for any entity — elf, dragon, samurai..." Autocomplete suggests entities as the user types. On select, navigates directly to the entity page.

4. **Quick-link chips.** 4-6 chips below the search, showing popular entities (e.g., "D&D Elf", "Tolkien Dwarf", "Dragon", "Samurai", "Drow"). Click navigates directly to that entity. Visual: pill-shaped, subtle background, magenta border on hover. The list is hand-curated, not dynamic.

**Visual hierarchy:** wordmark dominates, tagline supports, search is the action, chips are the shortcut.

---

## 4. Zone 2: Category grid

Six cards in a grid. The primary navigation surface of the home page.

**Categories (in display_order):**

1. **Tolkien** — Lord of the Rings, Hobbit, Silmarillion
2. **Dungeons & Dragons** — 5e races and subraces
3. **Elder Scrolls** — Skyrim, Oblivion, Morrowind
4. **World of Warcraft** — Alliance, Horde, neutral races
5. **Generic Fantasy** — High fantasy, dark fantasy, generic settings
6. **Named Creatures** — Dragons, unicorns, demons, angels

**Card content (each card):**

```
┌──────────────────────────────────────┐
│ [Category illustration or icon]      │
│                                      │
│ Tolkien                              │
│                                      │
│ Names from Middle-earth and beyond. │
│ One-sentence description.            │
│                                      │
│ Featured:                            │
│   Elf · Dwarf · Hobbit · Orc · Man  │
│                                      │
│ 12 generators →                      │
└──────────────────────────────────────┘
```

- **Illustration or icon area** (top). Static pixel art, ~120-180px tall. Optional for v1; can launch with just text if pixel art assets aren't ready.
- **Category name** in display font.
- **One-sentence description.** Body font. Clear and short. Conveys what the category contains.
- **"Featured" line.** 3-5 entity names listed as inline deep-links. Click goes directly to the entity page, not the category page. Comma or dot-separated.
- **Generator count.** Tiny meta text. Doubles as the "browse all" link to the category page.

**Why dual-targeting:** entity names are deep-linked for users who already know what they want (most SEO-bouncing visitors). The category card itself links to the category page for browse-mode visitors. One layout serves both intents.

**Grid behavior:**

- Mobile: 1 column, stacked
- Tablet (768px+): 2 columns
- Desktop (1024px+): 3 columns × 2 rows
- Wide desktop (1280px+): 3 columns × 2 rows with more spacing

**Card hover:** subtle lift (`translateY(-2px)`), magenta border highlight, soft glow. From design tokens.

---

## 5. Zone 3: Featured generator

One entity, full generator widget embedded inline. Lets visitors use the product without leaving the home page.

**Composition:**

- Section heading: "Try it" or "Featured this week" or similar
- Below: the actual generator widget for one entity (same component used on entity pages)
- Below the widget: a small link "See the full guide for [Entity]" pointing to the entity page

**Configuration:** the featured entity is set via a single `featured_entity_slug` value (env var or admin config). Manually rotated by the operator. No automation in v1.

**v1 scope:** can defer this zone if it adds too much complexity in the first build. The home page works without it. Re-add in v1.5.

---

## 6. Zone 4: Value prop strip

Three short sections side by side. Trust-building. Signals depth over content-farm competitors.

**Suggested three:**

1. **"Lore-accurate."** One-sentence explanation. Maybe a small icon (a scroll, a book, a checkmark).
2. **"Hundreds of names per entity."** Or similar quantification.
3. **"Authentic naming patterns."** Or "Sourced from canon and community wikis." Whatever phrasing fits.

**Visual:** light section, possibly slightly raised background (`--bg-surface`), three columns side by side on desktop, stacked on mobile.

**Tone:** confident, not breathless. The reader has just seen the category grid and is ready to be reassured this site is serious. Three short sentences, one detail each.

---

## 7. Zone 5: Recently added strip

Horizontal scrolling strip of 6-8 entities. Dynamic from Supabase by `updated_at DESC`. SEO freshness signal + return-visitor cue.

**Composition:**

- Section heading: "Recently added" or "Latest generators"
- Below: row of compact entity cards (smaller than category-card-embedded entity list)
- Each card: entity name, category name, one-line description, "Generate names →"
- On desktop: 4 cards visible at once with horizontal scroll for more
- On mobile: single column or horizontal scroll

**v1 scope:** can defer until you have enough published entities to make the strip feel meaningful (10+). For the first launch with 5-6 entities, this zone can be hidden via feature flag.

---

## 8. Zone 6: Footer

Standard footer. Three columns on desktop:

```
┌─────────────────────────────────────────────────────┐
│ Categories          Site            Project        │
│ • Tolkien           • About         • Github       │
│ • D&D               • Contact       • Roadmap      │
│ • Elder Scrolls     • Privacy       • Changelog    │
│ • WoW                                               │
│ • Generic Fantasy                                   │
│ • Named Creatures                                   │
└─────────────────────────────────────────────────────┘
```

**Categories column:** full sitemap. Click goes to category page.
**Site column:** about, contact, privacy. Static pages, defer to v1.5.
**Project column:** optional. Github link, roadmap, changelog. Defer.

Bottom: copyright, version, "Made by [Name]" with link.

---

## 9. v1 must-haves vs nice-to-haves

**v1 must-haves (launch with these):**

- Top nav with category dropdown and search
- Hero with video, wordmark, tagline, search input, quick-link chips
- Category grid with all six categories (illustrations optional)
- Footer with categories + basic links

**v1 nice-to-haves (defer if launch is delayed):**

- Featured generator embed
- Recently added strip
- Value prop strip (can ship without if content isn't ready)
- Category illustrations (text-only launch is fine)

**Deferred to later:**

- Personalization
- Search filters beyond entity autocomplete
- Multi-step character builder flows
- Social proof (testimonials, share counts, etc.)
- Newsletter signup
- Analytics-driven dynamic content

---

## 10. Performance requirements

The home page is the single most important performance surface. Most users land here first.

**Targets:**

- Largest Contentful Paint (LCP): < 2.5s on 4G connection
- Cumulative Layout Shift (CLS): < 0.1
- First Input Delay (FID): < 100ms

**Specific concerns:**

- **Video size.** 2MB is the budget for the hero video. Compress aggressively. Use `<video poster>` to show a static frame instantly while video loads.
- **Above-the-fold images.** Category card illustrations should be lazy-loaded (`loading="lazy"`) since they're below the hero.
- **Font loading.** Use `next/font` with `display: swap` to prevent FOIT (flash of invisible text).
- **JavaScript.** Home page should be mostly server-rendered. Only the featured generator (if included) needs interactive JS above the fold.

---

## 11. SEO requirements

- `<title>` tag: optimized for the homepage's primary keyword target (e.g., "Fantasy Name Generator — Authentic Names for D&D, Tolkien, and Beyond")
- `<meta name="description">`: ~155 chars, includes primary value prop and category breadth
- JSON-LD: `WebSite` schema with `SearchAction` describing the search input
- Open Graph tags for social sharing
- All category card links use real `<a>` tags with proper href (not click-only JS handlers)
- All entity deep-links from category cards use real `<a>` tags

The home page should be fully usable with JavaScript disabled (except video playback, search autocomplete, and any interactive widget). This isn't a hard requirement but it's a useful test for whether the page is SEO-clean.

---

## 12. Mobile-specific behavior

- Hero shrinks to ~40vh, video replaced with static image
- Search input becomes full-width tap target with larger padding
- Quick-link chips wrap to multiple lines
- Top nav collapses to hamburger; full-screen overlay shows categories
- Category grid stacks to single column
- Featured generator widget (if present) becomes full-width
- Recently added strip becomes horizontal-scroll carousel
- Footer columns stack

Mobile is a significant share of fantasy name generator traffic. Design and test it deliberately.

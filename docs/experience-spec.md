# Experience Spec — The Night Atlas

**Lives in:** `/docs` · **Companion to:** design-tokens.md (palette/type/motion tokens are unchanged and binding), pages-and-generator-spec.md (structure unchanged; this layers presentation on top), PRD §7 (Core Web Vitals remain launch criteria).

This document defines the site's experiential identity: the theme, the animation system, the per-page choreography, and the art direction for operator-supplied AI-generated assets. Nothing here changes information architecture, content, or SEO surface. It is a presentation layer with hard performance guardrails.

---

## 1. The concept

**The Night Atlas.** The site is a living pixel-art world seen at night. The visitor is a traveler crossing it; the six categories are realms, each with its own face. Scrolling is travel. Generating a name is summoning light. Saved names live in the traveler's **Satchel**.

Why this concept and not another: the locked design system (deep night blues, cyan light, magenta heat, pixel display type, "nighttime magical vista" hero) already *is* a nocturnal indie-game world. The Night Atlas doesn't decorate the brand; it explains it. And its animation language — flat pixel layers moving at different speeds — is the cheapest spectacular technique on the web, which is what lets an SEO site afford an experience layer at all.

Four pillars:

1. **The world is night; light is the UI language.** Cyan = magic/knowledge (links, focus, name glow). Magenta = life/heat (CTAs, warmth, the lantern). Interaction = illumination: hover lights things up, focus is a lantern ring, active states bloom.
2. **Scroll is travel.** Vertical scroll moves the traveler through layered scenes. Native scrolling only — never hijacked.
3. **Names are made of light.** Generation, pronunciation, locking, and saving all express themselves as light behavior (§4). The differentiator features are the theme's protagonists.
4. **Every realm has a face.** Six scenes, one palette, distinct motifs (§6). Curiosity about "what does the next realm look like" is the engagement engine.

No ambient audio anywhere. The only sound on the site is user-initiated pronunciation playback.

---

## 2. The journey, page by page

### 2.1 Home — "The Descent"

- **Hero:** the locked video remains the base layer. Add: (a) one foreground pixel-art silhouette layer (treeline/rooftops) parallaxing gently against it on scroll, (b) the particle canvas (drifting motes, ~120 particles), (c) a soft cursor-follow light bloom on desktop only, ±8px, disabled on touch and reduced-motion. The wordmark settles in with a single glow-bloom on load (≤600ms, after LCP).
- **Scroll narrative:** leaving the hero, the page "descends" — a tall layered backdrop (sky → far ridgeline → mid landscape) scrubbed by ScrollTrigger at three speeds. The six category cards sit in this landscape like lit waypoints.
- **Category cards = living dioramas.** Each card is a window into its realm: 2–3 parallax layers + one sprite-sheet animation (a flicker, a blink, a drift — one per card, looping slow). Hover: the diorama layers shift ~6px (transform-only tilt), the card lifts, magenta border per existing tokens. These cards are the home page's signature and the strongest "click to see more worlds" pull.
- **Footer = "The Campfire."** The one deliberately warm moment: a small pixel campfire/lantern sprite, magenta-warm glow pooling upward into the footer links. The traveler rests here.

### 2.2 Category pages — "Arriving in a Realm"

- Page opens on that realm's **scene band** (~45vh): a 4-layer parallax vista per §6, the realm's name set in display type with its signature glow. The generator (category mode, per pages-spec §2.6) sits directly beneath, framed by the realm (§2.3 frames).
- The entity grid below uses simplified diorama cards (2 layers, shared realm backdrop) so each realm page feels like a settlement within the region.
- Each realm gets **one signature scroll moment** — a single ScrollTrigger beat, not a film: e.g., the aurora brightens as you scroll the Elder Scrolls page; the second moon rises on WoW. One beat per realm, ≤1 scrubbed property.

### 2.3 Entity pages — "The Codex Entry"

- The generator is framed as **an artifact of its realm**: six frame treatments (one per category, *not* per entity — scope control), applied via a frame image + CSS vars. D&D = arcane circle corners; Tolkien = elven arch; Elder Scrolls = carved standing-stone edge; WoW = banner-and-sigil; Generic = star-chart border; Creatures = talon-and-scale.
- Below the generator, the register calms for reading: the guide renders as an **illuminated codex** — body type unchanged, but each section heading carries a small pixel vignette divider (12 shared designs, drawn from the asset manifest), the ToC is styled as a ribbon bookmark with a cyan thread indicating scroll position, and sections reveal with a single fade-rise (80ms, once, no scrub). Reading is sacred: nothing moves while the eye is in a paragraph.
- Related-generators links at the bottom render as **signposts at a crossroads** — a horizontal strip with small realm-tinted markers.

### 2.4 Utility moments

- **/saved → "The Satchel":** saved names rendered as collected light-slips in a satchel layout; remove = the slip dims and drifts off.
- **/list (shared):** "a page torn from a traveler's journal" — the names list on a journal-styled card, realm-tinted, with the constellation marks beside each name. Noindex stands.
- **404 → "Uncharted":** a lone lantern in empty dark, "You've wandered off the atlas," one link home. Thirty minutes of build time, outsized delight.
- **Page transitions:** View Transitions API crossfade-with-glow (180ms) where supported; hard cut elsewhere. No blocking transition screens, ever.

---

## 3. Motion system

### 3.1 Libraries (final)

| Tool | Use | Why |
|---|---|---|
| **GSAP + ScrollTrigger** | scroll scenes, parallax scrub, pinned beats | the standard for scroll choreography; fully free; transform-based |
| **Motion** (already in stack) | component micro-interactions, presence, layout, the Generate ritual | React-native ergonomics |
| **Custom canvas (~2KB)** | particles: motes, fireflies, star drift | one rAF loop, capped counts, pauses off-screen/`document.hidden` |
| **CSS `steps()` sprite sheets** | flickers, blinks, idles | authentic game feel, zero JS |
| **View Transitions API** | page-to-page continuity | progressive enhancement, free fallback |

**Banned:** three.js/WebGL (wrong aesthetic, heavy), smooth-scroll/scroll-hijack libraries (INP and accessibility damage), cursor replacement, autoplaying sound, any animation that runs before content paints.

### 3.2 Rules

- Animate **transform and opacity only**. No layout-affecting properties, no filter animation except the existing name-appear blur (≤300ms, compositor-friendly at this size).
- Scroll effects **scrub with native scroll**; nothing pins longer than one viewport; mobile gets at most 2 parallax layers per scene.
- Entrance reveals fire **once** (no re-trigger on scroll-up), max 1 stagger group per viewport.
- Every effect has a `prefers-reduced-motion` branch: static composed scene (layers flattened at rest positions), no particles, no scrub, instant transitions. The static site must still look finished — this is a design target, not a fallback apology.
- Extend the duration tokens: `--duration-scene: 1200ms` (scroll-scrubbed equivalences), `--duration-ritual: 550ms` (generate sequence cap).

---

## 4. Signature interactions

### 4.1 The Generate ritual

Press → a magenta pulse ring leaves the button (200ms) → name cards appear with the existing name-appear animation elevated: per-name 30ms stagger, letters resolve from a 2-frame glyph-scramble into the final name with the glow settling last. **Total ≤550ms, fully interruptible:** results are in the DOM instantly (the animation is garnish on already-rendered content), and re-pressing Generate cancels any in-flight animation and starts fresh. Power users hammering the button must never wait.

### 4.2 The Name Spotlight (the crown jewel)

Clicking any name card expands it (Motion layout animation) into a focused panel:

- The name large, in display type, full glow.
- **The constellation:** each pronunciation syllable rendered as a star (SVG dot + glow), connected by hairline strokes above the respelling text. Pressing play pulses the stars **in sequence, in time with the spoken syllables** — pronunciation made visible. (Implementation: stars equal the respelling's hyphen-split segments; pulse timing distributes the utterance duration across segments, stressed syllable brightest.)
- Meaning, part-by-part breakdown (given/family with each part's meaning), and the actions: copy, lock, save-to-Satchel, share.
- Save = the constellation contracts to a point of light and arcs toward the Satchel icon in the nav (450ms).

Cards themselves stay light (name, respelling, speaker, hover-glow); the Spotlight carries the spectacle. One spotlight at a time.

### 4.3 Lock and reroll

Locking pins the star: a small pixel pin/anchor stamps onto the card corner with a 1-frame sparkle; on reroll, locked cards hold steady (subtle steady glow) while unlocked cards re-run the ritual around them — the visual grammar of "this one is yours now."

---

## 5. Realm identities

One palette, six faces. Each realm = scene motif + signature sprite + signature scroll beat + frame style (§2.3).

| Realm | Scene motif | Signature sprite | Scroll beat |
|---|---|---|---|
| **Tolkien — The Westward Vale** | misty layered mountains, a distant white-cyan city light, river thread | fireflies over the river | mist layer thins as you descend |
| **D&D — The Arcane Ward** | wizard-city rooftops, floating glyph motes, magenta-lit windows | a glyph slowly rotating | glyphs drift upward past the viewport |
| **Elder Scrolls — The Aurora Ruins** | standing stones and ancient ruin silhouettes under a cyan aurora | aurora ribbon shimmer | aurora brightens mid-page |
| **WoW — The Riven Sky** | floating islands, twin moons (one cyan, one magenta — the faction duality) | banner rippling | the second moon rises |
| **Generic Fantasy — The Star Sea** | open rolling dark hills under a dense starfield, a lone road | a shooting star (rare, randomized) | the road's lantern line lights sequentially |
| **Named Creatures — The Deep Roost** | cavern mouth into open sky, winged silhouettes, clutch of glowing eggs | a creature eye blink | wings cross the moon once |

These motifs also drive each category's diorama card on home and its journal tint on `/list`.

---

## 6. Art direction (for operator-supplied AI art)

### 6.1 Style anchor

**Modern indie pixel art** — the register of Hyper Light Drifter, The Last Night, Eastward, Owlboy. *Not* 8-bit chunky: fine pixel grid (effective 3–4px pixels at display size), painterly lighting, atmospheric depth. Mood: nocturnal, bioluminescent, quiet wonder. Never: parchment/brown medieval, daylight, photoreal, smooth vector, anime.

### 6.2 Hard palette rule

Every asset uses **only** the token palette and shades derived from it: backgrounds within `#0A0E2A`–`#252C68`; light sources `#5CD1FF`/`#8FE5FF`/`#C2F0FF`; accents `#E54B9B`/`#FF6BB5`/`#FF8FCF`; never pure black, never warm yellows/oranges/reds (the campfire uses the magenta-pink family for warmth). Cyan is always the dominant light; magenta is always the scarce accent. An asset that violates the palette is rejected regardless of how good it looks.

### 6.3 Layering requirement

Parallax needs **separable layers**. For each scene, produce 4–5 layers as individual transparent PNGs: `sky` (gradient + stars/moon), `far` (silhouette ~15% scroll speed), `mid` (~40%), `near` (~70%), `fg` (foreground silhouette, 100%, mostly transparent). Workflow per layer: generate with the layer named in the prompt → if the generator can't isolate cleanly, generate the full scene plus a "silhouette only, transparent background" pass per layer and cut. Layers must overlap vertically by ≥15% so parallax never reveals seams.

### 6.4 Reusable prompt template

> Modern indie pixel-art [LAYER: e.g. "midground layer, transparent background"] of [REALM MOTIF — from §5], nighttime, viewed from a traveler's path. Fine pixel grid, painterly light. Strict palette: deep night blues (#0A0E2A, #131845, #1C2356), dominant cyan light source (#5CD1FF, #8FE5FF), scarce magenta accents (#E54B9B, #FF8FCF). Single light direction: [e.g. "cyan moonlight upper-left, magenta window-glow low-right"]. Atmospheric haze toward the horizon. No text, no characters, no warm colors, no pure black. Wide composition [WIDTH guidance], horizon at lower third.

Fill the bracketed slots per asset; keep everything else verbatim so the set stays coherent.

### 6.5 Pixelization pipeline (non-negotiable)

AI generators don't emit true pixel art. Every asset goes through: generate large → **downscale to the pixel grid** (scenes: 640px-wide working grid; sprites: 96–128px) with nearest-neighbor → palette-snap to the token ramp (any image tool's "match palette") → upscale nearest-neighbor to delivery size → export **PNG** (indexed where possible; no AVIF/lossy-WebP — they blur pixel edges). Display always uses the existing `.pixel-art { image-rendering: pixelated }` rule. Delivery sizes: scene layers 2560×(600–900); diorama layers 640×400; frames 1600×1200 (9-slice-friendly corners); dividers 1200×80; sprite sheets 96×96 per frame, 4–8 frames.

### 6.6 Asset manifest

**Launch tier** (required before public launch; everything else has fallbacks):
1. Home hero foreground silhouette layer (1)
2. Six diorama card sets (3 layers each = 18) + one sprite sheet each (6)
3. Twelve codex section-divider vignettes (12, shared across all entities)
4. Generic "Star Sea" scene, 5 layers (5) — it doubles as the default category scene for any realm whose art isn't ready
5. Campfire/lantern sprite sheet (1) · 404 lantern scene (1)

≈ 44 small assets. **Full tier** (roll out per realm, post-launch fine): remaining five realm scenes (25 layers), six generator frames, five more realm sprites, Satchel and journal dressing.

### 6.7 Fallback rule (art never blocks the build)

Every art slot has a coded fallback: token-gradient skies, CSS-drawn silhouette shapes, plain frames, particle-only motion. Claude Code builds the entire experience against fallbacks first; dropping finished PNGs into `/web/public/realms/<realm>/` upgrades each slot with zero code changes. Launch is gated on the launch-tier list only, and even that degrades gracefully if a piece slips.

---

## 7. Performance & accessibility guardrails (binding)

- PRD launch criteria stand: **LCP <2.5s, CLS <0.1, "good" CWV** on home and entity pages — measured with the experience layer ON.
- Animation JS budget: **≤60KB gzipped total** (GSAP core+ScrollTrigger ≈30, Motion ≈18, canvas+glue ≈5). Loaded after hydration; the page is fully readable and the generator fully usable before any of it arrives.
- All scene imagery below the hero is lazy-loaded; layer images are sized and `aspect-ratio`-reserved (CLS protection); the hero video keeps its poster.
- Particles: ≤150 desktop / 0 mobile; rAF paused when the canvas is off-screen or the tab is hidden.
- Mobile tier: static scene composites (single flattened image per scene), micro-interactions and the Generate ritual only, no scroll scrub, dioramas static with sprite animation retained.
- `prefers-reduced-motion`: §3.2 static branch, sprites frozen on their best frame, View Transitions off. Keyboard and screen-reader paths are identical to the non-animated site; the Spotlight is a proper dialog (focus trap, Esc closes); constellation pulses are decorative (`aria-hidden`) with the respelling text remaining the accessible pronunciation.
- Lighthouse runs in CI on home + one entity page; a CWV regression fails the build.

---

## 8. Kickoff addendum (paste-ready for Claude Code)

> Add to Step 1: implement `experience-spec.md` as a presentation layer — install GSAP+ScrollTrigger and the particle canvas, build the motion system (§3), the Generate ritual and Name Spotlight (§4), and all scenes/dioramas/frames **against the coded fallbacks in §6.7**. Art assets arrive later into `/web/public/realms/` and must slot in without code changes. The §7 guardrails are binding; reduced-motion and mobile tiers are first-class targets, not afterthoughts. Add to Step 2 (entity #1 gate): verify the ritual, Spotlight constellation, and CWV with the experience layer enabled. Add to Step 5: Lighthouse CI per §7.

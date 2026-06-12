# Design Tokens — Fantasy Name Generator

**Derived from:** locked hero reference (May 10, 2026 — nighttime magical vista)
**Status:** v1 lock; tokens may be refined during build, palette and typography are committed
**Companion to:** PRD v2

---

## 1. Color philosophy

The hero establishes a palette of **deep cool blues and luminous magentas**, with cyan as the dominant light source and warm magenta-pink as the accent/heat source. This is not a "fantasy" palette in the medieval sense — it's a *modern indie pixel art* palette that leans into atmospheric contrast, twilight depth, and bioluminescence.

The full site should preserve this emotional register. Avoid:
- Browns, tans, parchment beiges — these belong to a different (warmer, more rustic) fantasy aesthetic. Using them here will make the site feel inconsistent.
- Pure black backgrounds — the hero never goes fully black; it bottoms out at a deep blue-purple. The site should follow the same convention.
- Saturated reds, oranges, yellows as primary UI colors — these will fight the palette. Warm accents are restricted to the magenta-pink family and the lantern-flame warmth.

Treat the palette like a constrained painter's palette, not a brand color system. Most of the site sits in deep blues. Magenta is the accent that draws the eye. Cyan is for highlights and interactive states.

---

## 2. Color tokens

### 2.1 Primary palette

These are the foundational colors. Most of the UI uses these.

```
--bg-deep:           #0A0E2A   /* deepest background, near-black blue */
--bg-night:          #131845   /* primary background — used for body, cards */
--bg-surface:        #1C2356   /* elevated surfaces — cards, panels */
--bg-surface-2:      #252C68   /* hover state for surfaces */
--bg-overlay:        rgba(10, 14, 42, 0.85)  /* modal/overlay backgrounds */
```

### 2.2 Accent palette

The magenta-pink that makes the site feel alive. Use sparingly — too much and it stops feeling special.

```
--accent-magenta:    #E54B9B   /* primary accent — buttons, key CTAs */
--accent-magenta-hi: #FF6BB5   /* hover state, brighter magenta */
--accent-pink:       #FF8FCF   /* softer pink for secondary accents */
--accent-glow:       #FFB3DC   /* glow/highlight on accent elements */
```

### 2.3 Highlight palette

The cyan light. Use for links, focused/active states, generator outputs, "magical" UI moments.

```
--highlight-cyan:    #5CD1FF   /* primary highlight — links, focus rings */
--highlight-cyan-hi: #8FE5FF   /* hover state */
--highlight-pale:    #C2F0FF   /* very pale cyan — subtle highlights */
--highlight-glow:    rgba(92, 209, 255, 0.4)  /* cyan glow effect */
```

### 2.4 Text colors

Text needs to read well over dark backgrounds. These are tuned for contrast on `--bg-night` primarily.

```
--text-primary:      #F0E6FF   /* primary body text — slight cool tint, high contrast */
--text-secondary:    #B8AED8   /* secondary text — muted purple-tinted */
--text-muted:        #8077A8   /* tertiary, captions, metadata */
--text-on-accent:    #FFFFFF   /* text on magenta backgrounds */
--text-link:         #5CD1FF   /* link color — same as highlight-cyan */
--text-link-hover:   #8FE5FF   /* link hover */
```

### 2.5 Functional colors

Things that aren't decorative. Even these stay within the palette.

```
--success:           #5CFFB3   /* slightly cool green — confirmations */
--warning:           #FFC55C   /* warm but desaturated — warnings */
--error:             #FF5C8F   /* magenta-leaning red — errors */
--info:              #5CD1FF   /* same as highlight-cyan */
```

### 2.6 Borders and dividers

```
--border-subtle:     rgba(255, 255, 255, 0.08)   /* faint divider */
--border-default:    rgba(255, 255, 255, 0.15)   /* standard border */
--border-strong:     rgba(255, 255, 255, 0.25)   /* emphasized border */
--border-accent:     rgba(229, 75, 155, 0.4)    /* magenta accent border */
--border-highlight:  rgba(92, 209, 255, 0.4)    /* cyan focus ring */
```

### 2.7 Shadows and glows

Glows are essential to this aesthetic. They're how you make a button feel "magical" rather than mundane.

```
--shadow-sm:         0 2px 8px rgba(0, 0, 0, 0.3)
--shadow-md:         0 4px 16px rgba(0, 0, 0, 0.4)
--shadow-lg:         0 8px 32px rgba(0, 0, 0, 0.5)
--glow-magenta:      0 0 20px rgba(229, 75, 155, 0.5)
--glow-magenta-soft: 0 0 12px rgba(229, 75, 155, 0.3)
--glow-cyan:         0 0 20px rgba(92, 209, 255, 0.5)
--glow-cyan-soft:    0 0 12px rgba(92, 209, 255, 0.3)
```

---

> **Operator override (2026-06-12):** Generated/saved NAME text renders in `--font-body` via the shared `.name-text` class in `globals.css` (the single source of truth for name styling). The pixel display font blurs letterforms (i/l, rn/m) on unfamiliar invented names. `--font-display` remains for headings, the wordmark, and UI chrome. The "Name display" and "Generator name output" rows in §3.3 are superseded accordingly.

## 3. Typography

Pixel art aesthetic + readable long-form content = two-font system. Pixel display font for headlines and ornamental moments; clean serif for body. This pairing channels the "leather-bound bestiary" feel without sacrificing readability.

### 3.1 Font stack

**Display (headlines, section titles, generator name output):**
```
--font-display: 'Pixelify Sans', 'VT323', monospace;
```

`Pixelify Sans` is the recommended primary. It's a clean modern pixel font with full character set, multiple weights, and good readability at larger sizes. Available on Google Fonts, free. `VT323` is the fallback — a classic terminal-style pixel font, also free.

Avoid `Press Start 2P` for anything except special accent moments — it's too heavy and too "8-bit Mario" for the indie modern aesthetic. Acceptable for a logo or single short headline. Don't use it for everyday section titles.

**Body (paragraphs, guide content, descriptions):**
```
--font-body: 'EB Garamond', 'Crimson Pro', Georgia, serif;
```

`EB Garamond` is the primary — a digital revival of a Renaissance typeface. It has the literary, bestiary-page feel without being precious. Free on Google Fonts. `Crimson Pro` is the fallback, slightly more contemporary.

A serif body font is a deliberate choice. Sans-serif body would make the site feel like a SaaS dashboard. The serif anchors it in "book, lore, parchment" territory while staying highly readable.

**UI / functional text (buttons, form labels, navigation, small UI):**
```
--font-ui: 'Pixelify Sans', system-ui, sans-serif;
```

UI elements use the display font at smaller sizes. This keeps the pixel aesthetic present in the interactive surfaces. Falls back to system sans if pixel font fails to load.

**Monospace (code blocks, names, technical content):**
```
--font-mono: 'JetBrains Mono', 'Fira Code', monospace;
```

Used only for technical content or when a name needs to be displayed with letter-precision. Not core to the aesthetic.

### 3.2 Type scale

Modular scale, base 16px, ratio 1.25 (major third). All values in `rem`.

```
--text-xs:    0.75rem    /* 12px — captions, metadata */
--text-sm:    0.875rem   /* 14px — small UI text, labels */
--text-base:  1rem       /* 16px — body default */
--text-lg:    1.125rem   /* 18px — emphasized body */
--text-xl:    1.5rem     /* 24px — small headings, H4 */
--text-2xl:   1.875rem   /* 30px — H3 */
--text-3xl:   2.25rem    /* 36px — H2 */
--text-4xl:   3rem       /* 48px — H1 */
--text-5xl:   4rem       /* 64px — page hero headlines */
--text-6xl:   5.5rem     /* 88px — homepage hero only */
```

### 3.3 Type usage

```
H1 (page title):       --font-display, --text-4xl, color: --text-primary
H2 (section):          --font-display, --text-3xl, color: --text-primary
H3 (subsection):       --font-display, --text-2xl, color: --highlight-cyan
H4 (minor heading):    --font-display, --text-xl, color: --text-primary
Body paragraph:        --font-body, --text-base, line-height: 1.7, color: --text-primary
Small/caption:         --font-body, --text-sm, color: --text-secondary
Button label:          --font-ui, --text-sm, font-weight: 500, letter-spacing: 0.05em
Form label:            --font-ui, --text-sm, color: --text-secondary
Name display:          --font-display, --text-2xl, color: --highlight-cyan, text-shadow: --glow-cyan-soft
Generator name output: --font-display, --text-xl to --text-2xl, color varies
```

### 3.4 Letter-spacing and line-height

```
--leading-tight:     1.2     /* headings */
--leading-snug:      1.4     /* UI elements */
--leading-normal:    1.6     /* default */
--leading-relaxed:   1.7     /* body paragraphs */
--leading-loose:     1.9     /* poetic blocks, slow-read content */

--tracking-tight:    -0.02em /* large display */
--tracking-normal:   0       /* default */
--tracking-wide:     0.05em  /* uppercase UI labels */
--tracking-wider:    0.1em   /* small caps treatments */
```

---

## 4. Spacing system

Modular 4px-based scale. Use consistently — never invent magic numbers in component files.

```
--space-0:    0
--space-1:    0.25rem   /* 4px */
--space-2:    0.5rem    /* 8px */
--space-3:    0.75rem   /* 12px */
--space-4:    1rem      /* 16px */
--space-5:    1.25rem   /* 20px */
--space-6:    1.5rem    /* 24px */
--space-8:    2rem      /* 32px */
--space-10:   2.5rem    /* 40px */
--space-12:   3rem      /* 48px */
--space-16:   4rem      /* 64px */
--space-20:   5rem      /* 80px */
--space-24:   6rem      /* 96px */
--space-32:   8rem      /* 128px */
```

Default rhythm: section padding `--space-16` to `--space-24`. Card padding `--space-6` to `--space-8`. Inline element gaps `--space-2` to `--space-4`.

---

## 5. Border radii

The pixel aesthetic plays against rounded corners. Use them sparingly — sharp corners feel more "pixel art game UI" while soft corners feel "modern web." The right balance is mostly-sharp with selective softness on user-friendly elements.

```
--radius-none:   0          /* default for most surfaces */
--radius-sm:     2px        /* very subtle softening */
--radius-md:     4px        /* buttons, inputs */
--radius-lg:     8px        /* cards, panels */
--radius-xl:     12px       /* major containers */
--radius-full:   9999px     /* pills, avatars */
```

**Usage guidance:**
- Generator widget container: `--radius-lg`
- Buttons: `--radius-md`
- Input fields: `--radius-md`
- Name display cards: `--radius-sm` or `--radius-md`
- Modal overlays: `--radius-lg`
- Pills/badges: `--radius-full`
- Major sections / hero containers: usually `--radius-none` (sharp pixel edges)

---

## 6. Component-level token applications

How tokens combine into the most important components.

### 6.1 The generate button

The highest-attention element on every entity page. Use the magenta accent + glow.

```css
.generate-button {
  background: var(--accent-magenta);
  color: var(--text-on-accent);
  font-family: var(--font-ui);
  font-size: var(--text-base);
  font-weight: 500;
  letter-spacing: var(--tracking-wide);
  padding: var(--space-4) var(--space-8);
  border: none;
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-md), var(--glow-magenta-soft);
  cursor: pointer;
  transition: all 200ms ease-out;
}

.generate-button:hover {
  background: var(--accent-magenta-hi);
  box-shadow: var(--shadow-lg), var(--glow-magenta);
  transform: translateY(-1px);
}

.generate-button:active {
  transform: translateY(0);
  box-shadow: var(--shadow-sm), var(--glow-magenta-soft);
}
```

### 6.2 Generated name display

When names appear in the generator, they should feel like magical inscriptions.

```css
.generated-name {
  font-family: var(--font-display);
  font-size: var(--text-xl);
  color: var(--highlight-cyan);
  text-shadow: var(--glow-cyan-soft);
  padding: var(--space-3) var(--space-4);
  background: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-sm);
  transition: all 150ms ease-out;
}

.generated-name:hover {
  background: var(--bg-surface-2);
  border-color: var(--border-highlight);
  text-shadow: var(--glow-cyan);
}
```

### 6.3 Entity card (category page)

The cards that link to each generator from the category page.

```css
.entity-card {
  background: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-lg);
  padding: var(--space-6);
  transition: all 250ms ease-out;
}

.entity-card:hover {
  background: var(--bg-surface-2);
  border-color: var(--border-accent);
  transform: translateY(-2px);
  box-shadow: var(--shadow-md), var(--glow-magenta-soft);
}
```

### 6.4 Body text container

Guide content needs to read well. Generous line-height and constrained width.

```css
.guide-content {
  font-family: var(--font-body);
  font-size: var(--text-base);
  line-height: var(--leading-relaxed);
  color: var(--text-primary);
  max-width: 70ch;  /* readable line length */
}

.guide-content a {
  color: var(--text-link);
  text-decoration: underline;
  text-decoration-color: rgba(92, 209, 255, 0.4);
  text-underline-offset: 0.2em;
  transition: all 150ms;
}

.guide-content a:hover {
  color: var(--text-link-hover);
  text-decoration-color: var(--highlight-cyan);
}
```

---

## 7. Motion and animation

Light, intentional, never gratuitous.

### 7.1 Duration tokens

```
--duration-instant:  100ms    /* color changes, hover tints */
--duration-fast:     200ms    /* button states, simple transforms */
--duration-base:     300ms    /* most UI transitions */
--duration-slow:     500ms    /* page transitions, expansions */
--duration-slower:   800ms    /* atmospheric, deliberate moments */
```

### 7.2 Easing curves

```
--ease-out:      cubic-bezier(0.16, 1, 0.3, 1)     /* default — feels responsive */
--ease-in-out:   cubic-bezier(0.65, 0, 0.35, 1)    /* balanced both directions */
--ease-spring:   cubic-bezier(0.34, 1.56, 0.64, 1) /* slight overshoot — playful */
```

### 7.3 Name appearance animation

When new names appear in the generator, they shouldn't just pop in. A subtle fade-and-slight-rise feels magical.

```css
@keyframes name-appear {
  from {
    opacity: 0;
    transform: translateY(8px);
    filter: blur(2px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
    filter: blur(0);
  }
}

.generated-name {
  animation: name-appear var(--duration-base) var(--ease-out) backwards;
}

/* Stagger via inline style: animation-delay: calc(var(--i) * 30ms) */
```

### 7.4 Reduced motion

Always respect the user preference. Disable non-essential motion when set.

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
  /* Static fallback image for hero video */
  .hero-video { display: none; }
  .hero-static-fallback { display: block; }
}
```

---

## 8. Iconography

The site benefits from custom iconography rather than off-the-shelf icon libraries. Lucide or Feather icons will fight the aesthetic. Two options:

**Option A:** Source pixel art icons from a curated pack (Kenney's free pixel icon packs, Game Icons.net). Filter to those that match the cyan/magenta palette — recolor as needed.

**Option B:** Commission a small set of custom pixel icons (20-30 icons covering all common UI needs: search, menu, copy, refresh, settings, close, etc.). Budget: ~$200-400 for a custom set from a pixel artist.

For v1, Option A is fine. Pick a single pixel icon pack and stick with it for consistency.

**Sizing:**
```
--icon-sm:   16px   /* inline, alongside text */
--icon-md:   24px   /* button icons, default */
--icon-lg:   32px   /* feature icons */
--icon-xl:   48px   /* hero-level icons */
```

All icons should be square, rendered at exact pixel multiples (no scaling that produces fractional pixels), and use `image-rendering: pixelated` if raster.

---

## 9. Layout system

### 9.1 Container widths

```
--container-sm:    640px    /* narrow content, focused reading */
--container-md:    768px    /* default page width */
--container-lg:    1024px   /* wide content, dashboards */
--container-xl:    1280px   /* category/hub pages with grids */
--container-2xl:   1536px   /* hero, full-bleed sections */
```

### 9.2 Breakpoints

```
--bp-sm:    640px
--bp-md:    768px
--bp-lg:    1024px
--bp-xl:    1280px
--bp-2xl:   1536px
```

Mobile-first: write base styles for mobile, then add `min-width` media queries upward.

### 9.3 Grid for category pages

The category page (e.g., D&D) shows a grid of entity cards. The grid should breathe — too dense and the magical atmosphere is lost.

```
Mobile (default):           1 column,  gap: --space-4
Tablet (--bp-md):           2 columns, gap: --space-6
Desktop (--bp-lg):          3 columns, gap: --space-6
Wide desktop (--bp-xl):     4 columns, gap: --space-8
```

---

## 10. Image and asset rendering

All pixel art assets (sprites, icons, illustrations) need pixel-perfect rendering. Apply globally to image elements that contain pixel art:

```css
.pixel-art {
  image-rendering: pixelated;          /* Chrome, Firefox, Safari */
  image-rendering: -moz-crisp-edges;   /* older Firefox fallback */
  image-rendering: crisp-edges;        /* standard fallback */
}
```

This is essential. Without it, browsers will smooth-scale your pixel art and destroy the aesthetic.

---

## 11. Hero-specific tokens

The video hero has unique needs.

```
--hero-min-height:       80vh         /* hero takes most of viewport */
--hero-overlay-opacity:  0.3          /* dark overlay for text readability */
--hero-overlay:          linear-gradient(180deg,
                          rgba(10, 14, 42, 0) 0%,
                          rgba(10, 14, 42, 0.3) 60%,
                          rgba(10, 14, 42, 0.8) 100%)
```

The gradient overlay darkens the bottom of the hero so text/UI overlaid on it stays readable. Apply as a `::after` pseudo-element on the hero container.

Headline text over the hero uses `--text-5xl` or `--text-6xl`, with `text-shadow` for legibility:

```css
.hero-headline {
  font-family: var(--font-display);
  font-size: var(--text-6xl);
  color: var(--text-primary);
  text-shadow:
    0 2px 8px rgba(0, 0, 0, 0.6),
    var(--glow-cyan-soft);
  letter-spacing: var(--tracking-tight);
}
```

---

## 12. Implementation notes for Claude Code

- All tokens live in `app/globals.css` or equivalent as CSS custom properties on `:root`.
- Tailwind config should reference these custom properties via the `theme.extend.colors` and related sections, so utility classes use the same source of truth as raw CSS.
- Component files should never contain literal hex codes or px values for anything covered by these tokens. Use the variables.
- Font files (`Pixelify Sans`, `EB Garamond`) loaded via `next/font/google` for performance.
- The `prefers-reduced-motion` media query and the `image-rendering: pixelated` rule are non-negotiable.
- Mobile hero should serve a static image (sampled frame from the video) instead of the video itself, swapped via `<picture>` element or CSS media query.

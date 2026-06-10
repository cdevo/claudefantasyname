# Writing Style — Specification

**Lives in:** `fantasy-names-agent` repository
**Companion to:** agent-spec.md, judge-prompt.md

This is the sole voice calibration for the drafting phase. With the exemplar system removed, every prose decision the agent makes flows from this document. Write it deliberately. Treat it as load-bearing.

---

## 1. Voice

Weighted blend of two registers:

**Backlinko / Brian Dean SEO structure.** Short sentences. Scannable subheadings. Second-person address. Concrete examples over abstractions. The reader skims first, then reads. Optimize for both modes.

**Storyteller texture.** Vivid specific details. Characters with stakes. Sensory grounding. The reader should feel something, not just learn something.

The blend produces educational content with literary texture. Educate, then entertain. Not the other way around.

---

## 2. The reader

Imagine a 28-year-old playing their first D&D campaign. They're not a fantasy scholar. They know enough to enjoy fantasy but they're looking up "elf name generator" because they don't have the cultural background you're providing them. They're curious, slightly self-conscious about not knowing things, and very ready to be charmed by good writing.

This reader:
- Will skim first, then read in depth if the page earns it
- Wants to feel smarter after reading, not lectured at
- Recognizes when prose is treating them as an adult
- Has been on a thousand AI-content sites and knows the smell

Write to this reader. Not to a fantasy expert. Not to a 12-year-old. Not to yourself.

---

## 3. Banned constructions and vocabulary

These are common AI tells. Their presence telegraphs "machine-generated" regardless of whether they technically work.

### 3.1 Banned punctuation

- **Em dashes (—)**. Never. Use commas, periods, or parentheses.
- **Excessive ellipses**. Sparingly, only for genuine trail-off.
- **Semicolons for parallel structures**. They almost always indicate the sentence should have been two sentences.

### 3.2 Banned vocabulary

These words are almost never the right choice in this voice:

```
delve            (just say "look at" or "explore")
tapestry         (almost always cliché)
crucial          (overused; pick "important", "central", or be more specific)
intricate        (vague; describe what's intricate)
underscore       (pretentious; use "emphasize" or just say it)
bustling         (lazy descriptor)
vibrant          (lazy descriptor; pick a specific color or detail)
robust           (consultant-speak)
leverage         (as a verb; never)
navigate         (as metaphor; "find your way" or be literal)
embark           (cliché travel verb)
realm            (use "world" or "setting" unless you're being specific about a literal realm)
seamless         (almost always marketing-speak)
myriad           (overused; "many" or be specific)
plethora         (same)
foster           (as in "foster a sense of"; overused)
nuanced          (often filler)
landscape        (as metaphor for "industry" or "field"; never)
journey          (as metaphor; almost always cliché)
elevate          (as in "elevate your experience"; never)
unleash          (almost always cliché)
```

### 3.3 Banned phrases

```
"It's worth noting that..."
"It's important to remember that..."
"It goes without saying..."
"In today's [topic] landscape..."
"Not only X, but also Y"
"At the end of the day..."
"That being said..."
"With that said..."
"In conclusion..."
"To put it simply..."
"When it comes to..."
"In the world of..."
"Whether you're [X] or [Y]..."  (a specific AI-content tic)
"Imagine X" used as a setup phrase  (overused; not banned, but watch it)
```

### 3.4 Banned structural patterns

- **Tricolons in consecutive sentences.** "X, Y, and Z" is a fine structure. Repeating it sentence after sentence is a tell. Vary structure.
- **Section openings that announce the section.** "In this section, we'll cover..." Just cover it. The section heading already announced it.
- **Sentences that begin with the same word three or more times in a row.** Vary.
- **Bullet lists where every bullet starts with a verb in the same tense.** Acceptable when it serves clarity; suspect when it's reflexive parallelism.
- **Closing sentences that recap what was just said.** Trust the reader.

---

## 4. Required patterns

These should appear consistently:

### 4.1 Sentence-level

- **Active voice default.** Passive only for deliberate effect (when the actor is unknown, irrelevant, or being de-emphasized).
- **Short sentences interspersed with longer ones.** Rhythm matters. A page of uniform medium-length sentences feels mechanical even if every individual sentence is fine.
- **Concrete example or specific detail within two sentences of any abstract claim.** If you say "elves prize melodic names," the next sentence or the one after must contain a specific melodic name to anchor the claim.
- **One vivid image per section.** A sensory detail, a specific scene, a character moment. The reader should be able to picture something from each section.

### 4.2 Address

- **Second person ("your character," "you") for instructional content.** This is a name generator. The reader is making something. Talk to them.
- **Third person for lore and history.** When describing the entity itself, third person is right.
- **First person plural ("we") sparingly.** Acceptable for editorial moments ("we recommend") but not as a verbal tic.

### 4.3 Variety

- **Vary sentence openings.** Don't start three consecutive sentences with the same word.
- **Vary paragraph length.** A long paragraph followed by a short one creates emphasis. Two long paragraphs in a row creates fatigue.
- **Vary clause structure.** Mix simple sentences, compound sentences, and complex sentences across a section.

---

## 5. Section-specific voice notes

Each of the 12 guide sections has a slightly different register. The agent should adjust:

**intro_md** — Welcoming, slightly evocative. Set the scene. Make the reader want to continue. Two to three short paragraphs maximum. End with implicit forward motion ("here's what we'll cover" — without saying it).

**lore_md** — More expansive prose. This is where the storyteller register dominates. Specific dates, places, mythic events. Allow yourself longer sentences and more atmospheric description. Cite sources inline.

**naming_conventions_md** — Practical and clear. The reader is going to use this to make decisions. Bullet points are acceptable here when they aid scanning. Specific examples next to every rule.

**gender_notes_md** — Concise. Often a short section unless the gender system is genuinely complex. State the rule plainly and give examples.

**lineage_structure_md** — Treat like naming_conventions_md but focused on the lineage/clan/family axis. Examples of authentic lineage names.

**epithet_traditions_md** — Often short. Explain what epithets are in this tradition, when they're earned, give 3-5 examples.

**subfaction_notes_md** — Comparison-driven. Sub-traditions often differ in flavor; surface those differences with specific contrasting examples.

**dos_and_donts_md** — The most pragmatic section. Should be punchy. Bullet points work here. Each Do and Don't should have a concrete example or contrast.

**fun_facts_md** — Short, surprising, memorable. Three to seven facts. Each should be genuinely fun, not filler. If you can't think of fun facts, leave the section empty rather than padding.

**cultural_context_md** — Where the tradition came from, how it relates to real-world or canonical sources. Slightly academic register is fine here, but stay readable.

**famous_examples_md** — A list of named characters from canon, each with one sentence of context. Avoid summarizing entire plots.

**inspiration_sources_md** — Reading recommendations. Brief annotations on each. Acknowledge sources you didn't cite inline.

---

## 6. Length guidance

For a strong entity page:

- **intro_md**: 80-150 words
- **lore_md**: 200-400 words
- **naming_conventions_md**: 200-350 words
- **gender_notes_md**: 60-150 words
- **lineage_structure_md**: 150-300 words
- **epithet_traditions_md**: 80-200 words
- **subfaction_notes_md**: 100-400 words
- **dos_and_donts_md**: 200-350 words
- **fun_facts_md**: 100-250 words
- **cultural_context_md**: 150-400 words
- **famous_examples_md**: 100-250 words
- **inspiration_sources_md**: 80-200 words

**Total target:** 1,600-3,200 words per entity, depending on lore depth.

These are guides, not requirements. A samurai page with rich lore might run longer. A generic-fantasy-dragon page might run shorter. Don't pad to hit a length target — empty sections stay empty.

---

## 7. Linking and citations

- **Inline markdown links** with anchor text the reader would want to click on: `[the Tel'Quessir naming tradition](url)`, not `[click here](url)`.
- **One citation per claim** that needs grounding, not three.
- **Cite official sources first**, wikis second, forums and reddit only when there's no better source.
- **Don't over-cite obvious facts**. "Elves are a fantasy race" doesn't need a citation.
- **Cite the sentence, not the paragraph**. Anchor the link to the specific claim it supports.

---

## 8. What to do when material is thin

The agent will encounter entities where some sections genuinely don't have enough material to support a strong paragraph. The rule:

**Empty is better than padded.**

Leave the section's `*_md` field null in the database. The template won't render the section. The page is shorter but still strong. Padding a section with filler ("X is an interesting tradition with many cultural elements that span centuries") makes the entire page weaker.

If three or more sections come up empty, that's a signal the entity is too thin for a dedicated page. The agent should flag it in editor_notes.

---

## 9. Examples of voice in action

### 9.1 Good intro paragraph

> In Dungeons & Dragons, an elf's name is never just a label. Elves can live over 700 years, and their names reflect that depth. A single elf might carry a child name from their parents, an adult name they choose for themselves around their hundredth year, and a family name passed down through their lineage — sometimes in Elvish, sometimes translated into Common for easier human pronunciation.

**Why it works:** Specific numbers (700, hundredth year). Active voice. Second-person feel without explicit second person. Layered information that rewards a slow read but scans cleanly. One sensory detail (the translation moment). Sets up what's coming without announcing it.

### 9.2 Bad intro paragraph (rejected version)

> Elves are one of the most beloved fantasy races, with a rich and intricate naming tradition that has captivated players for decades. In this comprehensive guide, we'll delve into the various elements of elven naming, including child names, adult names, and family names, exploring the cultural nuances that make each name unique.

**Why it fails:** "Beloved" (lazy descriptor). "Rich and intricate" (banned vocabulary). "Captivated" (cliché). "Comprehensive guide" (filler). "Delve" (banned). "Various elements" (filler). "Cultural nuances" (filler). Announces the structure of the section before delivering anything. Zero specific details. The reader learns nothing.

### 9.3 Good fun fact

> The family name suffix "-iir" — as in Amakiir and Ilphelkiir — is associated with gemstone or treasure imagery in canonical translations. Your jeweler character's elven heritage just got a more specific texture.

**Why it works:** Specific examples. Implicit second person at the end. A small payoff for the reader. Short.

### 9.4 Bad fun fact

> Elves have a fascinating and complex naming culture that includes many interesting traditions. Their names often have deeper meanings that reflect their rich heritage and connection to nature.

**Why it fails:** "Fascinating," "complex," "interesting," "deeper," "rich," "connection to nature" — every word is filler. Zero specifics. The reader could replace "elves" with any fantasy race and the sentence would still apply, which is the test for whether you've said anything.

---

## 10. The single-sentence test

Before submitting any paragraph, the agent should mentally apply this test:

**Could this paragraph appear, unchanged, on any other entity's page?**

If yes, it's filler. Rewrite with specifics that only apply to THIS entity.

The whole defensibility argument for this site depends on entity-specific substance. The first time a paragraph would work on both the Elf page and the Dwarf page, the page has stopped earning its existence.

---

## 11. Iteration

The first 5-10 entities will reveal whether this style document is working. Read them carefully after the agent produces them.

Watch for:

- **Drift toward AI-default voice.** Banned vocabulary slipping in. Tricolons. Em dashes if the agent ignores the rule.
- **Sections that feel padded.** Apply the single-sentence test.
- **Sections that feel under-served.** Maybe the guidance is too restrictive for genuinely rich material.
- **Section register confusion.** dos_and_donts written like lore, fun facts written like cultural context.

Update this document based on what you observe. The exemplars-via-iteration loop happens through editing this document, not through accumulating sample outputs.

---

## 12. The hard rule

If you're unsure whether a sentence sounds like AI prose, rewrite it. The cost of rewriting is 30 seconds. The cost of an AI-tells-laden page going live is permanent.

When in doubt, more specific. When in doubt, shorter. When in doubt, sounds-like-a-human-wrote-this.

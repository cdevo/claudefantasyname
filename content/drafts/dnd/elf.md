---
slug: elf
category_slug: dnd
name: Elf
display_name: D&D Elf
display_order: 1

generation_mode: invented
naming_pattern: "{given} {family}"
supports_gender: true
gender_options: ["male", "female"]
supports_lineage: true
lineage_label: Family Name
supports_epithet: false
epithet_label: null
length_options: ["short", "medium", "long"]
default_filters:
  gender: any
  length: any

meta_title: D&D Elf Name Generator | Lore-Accurate 5e Elven Names
meta_description: Generate elf names that follow real Player's Handbook naming conventions. Adult names, family names, and child names, each with pronunciation and meaning, reviewed by a human.
keyword_target: dnd elf name generator

sources:
  - id: src_001
    url: https://www.dndbeyond.com/species/16563-elf
    title: Elf - D&D Beyond
    source_type: official_lore
    used_inline: true
    snippet: 5e elf species page; adulthood around age 100, child and adult naming structure.
    notes: Primary canonical source for the naming structure. High trust.
  - id: src_002
    url: https://forgottenrealms.fandom.com/wiki/Elf
    title: Elf - Forgotten Realms Wiki
    source_type: wiki_fandom
    used_inline: true
    snippet: Tel'Quessir overview, Corellon origin myth, subrace cultures.
  - id: src_003
    url: https://forgottenrealms.fandom.com/wiki/Elven_language
    title: Elven language - Forgotten Realms Wiki
    source_type: wiki_fandom
    used_inline: true
    snippet: Phonetic texture of Elvish; compound word formation.

component_summary:
  given_male:
    approved: 18
    pending: 0
    rejected: 0
    samples: [Theralion, Vaelis, Corandhil, Eryndor, Sylmarin]
  given_female:
    approved: 18
    pending: 0
    rejected: 0
    samples: [Aelenwe, Sylvirae, Naerilla, Ithreniel, Caelwynna]
  given_neutral:
    approved: 8
    pending: 0
    rejected: 0
    samples: [Aelith, Morwyn, Sael, Yvanthe, Velantra]
  family:
    approved: 46
    pending: 0
    rejected: 0
    samples: [Galathorn, Vandriel, Caemerel, Thalionel, Sylvaranthalas]
  child:
    approved: 22
    pending: 0
    rejected: 0
    samples: [Nym, Tev, Sia, Pell, Fenn]

relationships:
  - to_entity_slug_proposed: wood-elf
    relationship: subrace_of
    notes: Major subrace; likely its own page given search volume.
    status: proposed
  - to_entity_slug_proposed: high-elf
    relationship: subrace_of
    notes: Major subrace.
    status: proposed
  - to_entity_slug_proposed: drow
    relationship: subrace_of
    notes: Dedicated page planned; house-name system differs sharply.
    status: proposed
  - to_entity_slug_proposed: half-elf
    relationship: related_to
    notes: Lineage-related entity.
    status: proposed

publish_status: review
editor_notes: |
  Hand-built entity #1 (Step 2 validation gate). Name pool written to PHB
  phonetic conventions without reproducing canonical names. PROSE rewritten
  2026-06-15 to the DM-voice flexible-section format (matches
  content/exemplars/drow.md): three-name lifecycle led from the front, name
  banks, generator formula, child-name section kept prominent. No epithet
  section (elves have no strong epithet tradition; supports_epithet false).
  Component counts are validation-scale (~40 per required type); agent runs
  will produce larger pools. NOTE: elf is the live/published entity — the DB
  row still serves the prior prose until this draft is re-published.
last_reviewed_by: chris
last_reviewed_at: 2026-06-11T00:00:00Z

generation_rules: |
  PHONETICS: liquid consonants (l, r, v, n) and soft fricatives (th, s, sh).
  Open vowel endings common for female-leaning names (-a, -ae, -we), closed
  endings for male-leaning (-or, -il, -ion, -as). No hard plosive clusters.
  LENGTH: adult given names 2-4 syllables, 4-10 letters. Child names 1-2
  syllables, 3-5 letters. Family names 2-5 syllables, compound-feeling.
  GENDER: distinctions are minimal per the PHB; a meaningful share of the
  pool should be neutral (gender null).
  FAMILY NAMES: read as compound Elvish words; meaning field carries the
  Common translation (e.g. "green-hall crown").
  APOSTROPHES: avoid entirely for surface elves; they belong to drow houses.
  CANONICAL EXAMPLES (representative): Amakiir, Galanodel, Siannodel,
  Caelynn, Quarion, Soveliss, Mialee, Erevan.
---

An elven name can be beautiful. That does not mean it should be soft.

The sounds flow, yes. Liquid consonants, open vowels, a name that drifts off the tongue like the last note of a song. But underneath that music sits something most fantasy names never carry: time. An elf can live past seven hundred years, and the name has to hold all of it.

That is the real trick of naming an elf.

You are not naming a person who will grow old and die in a human lifetime. You are naming someone who will still be answering to this name long after your campaign ends, your character's grandchildren are dust, and the kingdom in your backstory has changed its borders twice.

Here is how to build a name that can carry seven centuries without losing its shape.

## The Three Names of an Elf

Most people get one name and keep it. An elf gets three, and the difference between them is the whole story.

A young elf is given a **child name** by their parents, a small, quick thing meant to be shouted across a meadow. Then, [around their hundredth birthday, the elf chooses their own adult name](https://www.dndbeyond.com/species/16563-elf) in a quiet ceremony in front of their family. On top of both sits the **family name**, an ancient compound word the lineage has carried for thousands of years.

So a single elf might be **Nym** to a childhood friend, **Theralion** to the world, and **Galathorn** to anyone tracing the bloodline.

This is a gift when you build a character. The names tell a story by themselves. The adult name is the self every elf chose to become. The child name is the self they were handed. And whether someone still uses the old one says everything about the relationship: from a parent it lands as tenderness, from a rival it lands as a blade.

## The Lore Behind Elf Names

Elves take names seriously because of how they think they began.

In the Forgotten Realms, elves call themselves the [Tel'Quessir, "the People"](https://forgottenrealms.fandom.com/wiki/Elf). Their own myths say the first of them rose from drops of divine blood that the god Corellon shed in his long war against the orc god Gruumsh. A people who believe they started as something a god bled do not name their children carelessly.

The shape of an elven life then shapes the name. Elves mature at roughly a human pace but spend decades longer being treated as young, and they are not considered adults until around their hundredth year. That delay is why the self-chosen adult name exists. An elf has had a full human lifetime to decide who they are before they pick the name they will wear for centuries.

Family names work on an even longer clock. They are compound Elvish words passed down a lineage, often describing a founding event so old that even the elves have forgotten it. When elves live among humans, they often translate the name into the Common tongue so their neighbors can actually say it. The drow of the Underdark broke from all of this, turning the family name into a declaration of rank, which is why they get [their own page](/dnd/drow).

## The Basic Elf Naming Formula

A full adult elf name follows a simple shape:

**Given Name + Family Name**

Like **Theralion Galathorn**.

"Theralion" is the adult name the elf chose for themselves. "Galathorn" is the lineage, a word that means something like "green-hall crown."

Build the given name first, since it is the one your character actually picked. Then hang the family name off it. The given name is who the elf decided to be. The family name is the long line of history they decided to be it within.

## What Elf Names Should Sound Like

An elf name should sound like it has been spoken for a thousand years without losing its shape.

The melody does most of the work. Reach for two kinds of sound and avoid a third.

### Liquid consonants

These are the soft, flowing sounds that never stop the name dead:

**l, r, v, n**

They let the name pour rather than march. Theralion flows. Vaelis flows. A name built on these reads as elven before you even reach the meaning.

### Soft fricatives and open vowels

Thread in airy fricatives and let the name open out:

**th, s, sh** with endings like **-a, -ae, -we, -ion, -il**

These give the name its drift, that sense of trailing off into a held note. Aelenwe. Maethirion.

### No hard clusters

Here is the one to avoid. **Grukk** is not an elf. Hard plosive clusters (k, g, t jammed together) belong to dwarves and orcs. If your elf name sounds like it could be barked across a forge, it has wandered into the wrong tradition. Sand off the hard edges and let it flow again.

One more rule, quiet but firm: **no apostrophes.** Canonical surface-elf names almost never use them. They belong to drow houses like Do'Urden, not to a wood elf. An apostrophe on an elf name is costume jewelry.

## How to Build an Elf Given Name

The fastest way is to fuse a flowing front piece to a soft ending.

Start with a front piece:

* Thera
* Vael
* Aelen
* Sylv
* Naer
* Ither
* Caelw
* Eryn
* Mael
* Quar

Then add an ending:

* ion
* is
* we
* iel
* ae
* or
* andil
* ynn
* eth
* as

Now let them flow together.

Examples:

* **Theralion** → Thera + (l)ion
* **Vaelis** → Vael + is
* **Aelenwe** → Aelen + we
* **Sylvariel** → Sylv + (a)riel
* **Naerinor** → Naer + (i)nor
* **Caelwynn** → Caelw + ynn
* **Eryneth** → Eryn + eth
* **Quarandil** → Quar + andil

Say each one aloud. If it pours off the tongue, you have it. If you stumble, pick a softer ending. And remember the lore is on your side here: every adult elf name is, by custom, a name somebody chose for themselves. You are doing exactly what an elf would do at the ceremony.

## Male, Female, and Neutral Elf Names

The Player's Handbook is clear that elves see little difference between male and female names, and plenty of canonical names are worn by both. So this is the gentlest gender split in fantasy.

In practice, the ending does the leaning.

### Female-leaning names

Open vowel endings, trailing soft:

* Aelenwe
* Sylvirae
* Naerilla
* Ithreniel
* Caelwynna

### Male-leaning names

Closed consonant endings, landing a little firmer:

* Theralion
* Vaelis
* Eryndor
* Corandhil
* Sylmarin

### Neutral names

A meaningful share of elf names belong to anyone, and these appear under any filter:

* Aelith
* Morwyn
* Sael
* Yvanthe
* Velantra

Do not overthink it. If a name sounds right for your character, the lore is genuinely on your side.

## Family Names: Words With History In Them

The given name is chosen. The family name is inherited. That makes it the part of an elf's name with actual history packed inside.

A family name is a compound Elvish word, and it usually means something concrete: **Galathorn** reads as "green-hall crown," a hall built in a green valley by some ancestor whose face no one alive remembers. Lineages keep these names for thousands of years.

Two practical notes for building one.

First, the translation custom. Elves living among humans often go by the Common rendering, so "Theralion Galathorn" and "Theralion of the Green-Hall Crown" are the same person in different company. Use whichever fits your table's tone, or both.

Second, **don't double the meaning.** If your given name evokes the moon, a moon-themed family name makes the whole thing read like a parody. Pair a name about a person with a family name about a place or a deed, and let the two halves do different jobs.

## Child Names

This is the section most name guides skip, and it is the most fun one for an elf.

A child name is small. One or two syllables, easy for a human-paced childhood friend to shout across a field while the centuries-long elf was still, briefly, a kid.

Examples:

* Nym
* Sia
* Tev
* Pell
* Fenn

The reason to bother: a child name is free characterization. Drop it into a flashback, give it to a parent NPC, or hand it to an old friend who refuses to update. "Nym" landing on a 300-year-old archmage tells your table something the adult name never could. Just know the etiquette. Using an adult elf's child name without invitation is roughly the social weight of using someone's retired stage name. Some elves smile. Some duel.

## Elf Names by Subrace

The subraces share the naming system but not the accent. A little care here places your character on the map.

### High elves

The sun and moon elves hold closest to formal High Elvish. Longer names, older forms, and family names that have never needed translating because nobody dares shorten them. If you want a name that feels ancient and a little aloof, lean here.

### Wood elves

Wood elves trim everything. Their names sit closer to the land, with shorter vowel runs and meanings drawn from rivers and seasons rather than halls and crowns. A wood elf name should sound like it grew outdoors.

### Drow

The drow kept the melody and inverted the politics. Their surname is a House name, the House is a political faction, and the matriarchs treat the name as a claim of rank rather than an inheritance. They sound elven until the consonants turn to venom, which is a whole separate craft covered on the [drow page](/dnd/drow).

## Elf Name Examples

Ready-to-use names, grouped by the kind of elf you need.

### Female adult names

* Aelenwe Sylvaranthalas
* Naerilla Caemerel
* Ithreniel Vandriel
* Caelwynna Galathorn
* Sylvirae Thalionel

### Male adult names

* Theralion Galathorn
* Eryndor Vandriel
* Corandhil Caemerel
* Sylmarin Thalionel
* Vaelis Sylvaranthalas

### Neutral adult names

* Aelith Morwyn
* Sael Velantra
* Yvanthe Caemerel
* Morwyn Vandriel

### Child names

* Nym
* Sia
* Tev
* Pell
* Fenn

### High-elf formal names

* Maethirion Quessanthe
* Quessanthe Sylvaranthalas
* Ravalineth Thalionel

## Elf Naming Dos and Don'ts

### Do say it aloud three times

Elven names live in the mouth. If you stumble on Maethirion at the table, take Vaelis instead. A name you can't say is a name you won't use.

### Do choose the meaning second

Pick a name your ear likes, then check what it means. "Quiet blade" landing on a barbarian elf is a better story than a name chosen off a spreadsheet of meanings.

### Do use the child name

A flashback, a parent NPC, an old friend who never updated. The child name is the cheapest, richest piece of characterization an elf has.

### Don't borrow the famous ones

Naming your elf Legolas or Drizzt tells the table you ran out of patience, and every joke for the next six sessions writes itself. Borrow the sound, not the name.

### Don't stack apostrophes

T'hael'andra is not more elven than Thaelandra. It is the same name wearing costume jewelry. Surface elves use none.

### Don't make every name long

A party of Quessanthe Sylvaranthalas and Maethirion Ravalineth needs a Nys or a Sael for contrast. Short elven names exist, and they hit hard precisely because they are rare.

## Famous Elf Names and What They Teach

### Corellon

The creator deity of elvenkind, whose spilled blood is where elves say their whole species began. The name proof that even a god of the elves follows the flowing-sound rule.

### Erevan Ilesere

The elven trickster god. Proof that even divine names follow the given-plus-family pattern: a personal name and a lineage, same as any mortal elf.

### Mialee

The iconic 3rd-edition wizard, and a perfect example of a short, sayable elven given name. Two syllables, all flow, instantly memorable.

### Drizzt Do'Urden

The most famous elf in D&D is a drow, and his apostrophed House name marks the Underdark system, not the surface one. A useful reminder of where apostrophes actually belong.

### Tanis Half-Elven

From Dragonlance. His epithet-as-surname shows what happens to elven naming when a character lives caught between two worlds, claimed fully by neither.

## A Simple Elf Name Generator Formula

When you need an elf name fast, run these four steps.

### Step 1: Choose the subrace

* High elf (long, formal, ancient)
* Wood elf (short, earthy, close to the land)
* Generic surface elf

### Step 2: Build the given name

Fuse a flowing front piece to a soft ending:

* Thera / Vael / Aelen / Sylv / Naer + ion / is / we / iel / eth

Lean the ending female (open vowel) or male (closed consonant), or keep it neutral.

### Step 3: Add a family name

A compound word with a meaning behind it (a place, a deed). Don't echo the meaning of the given name:

* Galathorn, Vandriel, Caemerel, Thalionel, Sylvaranthalas

### Step 4: Pick a child name (optional)

One or two syllables for flashbacks and old friends:

* Nym, Sia, Tev, Pell, Fenn

If the finished name pours off the tongue and means something you like, you're done.

## Where to Read More

- **The [D&D Beyond elf species page](https://www.dndbeyond.com/species/16563-elf).** The official source for the three-name lifecycle this whole guide is built around. Start here.
- **The [Forgotten Realms Wiki entry on elves](https://forgottenrealms.fandom.com/wiki/Elf)**, a deep fan reference, for the Tel'Quessir and the Corellon origin myth — plus its [Elven language page](https://forgottenrealms.fandom.com/wiki/Elven_language) for the documented sound of Elvish.
- **The appendices to *The Lord of the Rings*, on Quenya and Sindarin.** Tolkien's own pronunciation notes are the root of the whole "elven" sound, and still the best ear for it.

## Final Thoughts: What Makes an Elf Name Work?

A great elf name should sound older than the person wearing it.

Beautiful, but not fragile.

Flowing, but never weightless.

A name that could be sung, and has been, for longer than your whole setting has existed.

The best elven names sound like a held note in an ancient hall, chosen by someone who had a hundred years to decide exactly who they wanted to be.

When in doubt, remember the rule:

**The child name is who they were given. The adult name is who they chose. The family name is the long line they chose it within.**

Build those layers well, and your elf will sound like they were already old when your story began, and will still be answering to the name long after it ends.

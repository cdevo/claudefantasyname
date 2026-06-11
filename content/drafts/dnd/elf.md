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
  phonetic conventions without reproducing canonical names (copyright
  hygiene rule 3). Component counts are validation-scale (~40 per required
  type); agent runs will produce larger pools. epithet_traditions_md left
  empty deliberately: elves don't have a strong epithet tradition and
  empty beats padded.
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
  CANONICAL EXAMPLES (max 8, representative): Amakiir, Galanodel, Siannodel,
  Caelynn, Quarion, Soveliss, Mialee, Erevan.
---

## intro_md

An elf in Dungeons & Dragons can live past 700 years, and elven names are built to carry that span. A single elf might answer to three names before their second century: a child name their parents chose, an [adult name they select for themselves around their hundredth birthday](https://www.dndbeyond.com/species/16563-elf), and a family name their lineage has used since before most human kingdoms had walls.

This generator composes adult given names and family names that follow the Player's Handbook conventions, with a separate mode for child names. Every name in the pool was written to the documented sound of Elvish and approved by a human before it reached this page.

## lore_md

In the Forgotten Realms, elves call themselves the [Tel'Quessir, "the People"](https://forgottenrealms.fandom.com/wiki/Elf). Their own myths say the first of them rose from drops of divine blood that Corellon Larethian shed in his long war against the orc god Gruumsh. A people who believe they began as something a god bled tend to take names seriously.

The structure of an elven life shapes the structure of an elven name. Elves mature at the same pace as humans but spend decades longer being treated as young, and they are not considered adults until around their hundredth year. At that point an elf declares adulthood and chooses an adult name, usually in a quiet ceremony in front of their family. Everyone who knew them before that day also knows their child name, and whether someone still uses it is a small social signal. From a parent it lands as tenderness. From a rival it lands as a blade.

Family names work differently. They are compound Elvish words passed down a lineage, and when elves live among humans they often translate them into Common so their neighbors can actually say them. An elf introducing herself at a human trade post might offer "Silverfrond" rather than the Elvish original, because the original takes longer to say than the conversation will last. The drow of the Underdark broke from all of this; their matriarchal houses treat names as declarations of rank, which is why they get [their own page](/dnd/drow).

## naming_conventions_md

Elvish is a melodic language, and the [phonetic texture](https://forgottenrealms.fandom.com/wiki/Elven_language) does most of the work of making a name read as elven. The rules below are what the generator's pool was written against.

**Sound.** Favor liquid consonants (l, r, v, n) and soft fricatives (th, s). Theralion flows. Grukk does not. Hard consonant clusters belong to dwarves and orcs.

**Length.** Adult given names run two to four syllables: Vaelis, Aelenwe, Maethirion. One-syllable adult names are rare enough to be a statement.

**Stress.** Elven names usually stress an early or middle syllable: ay-LEN-way, theh-RAH-lee-on. The pronunciation under every generated name marks the stressed syllable in capitals.

**Family names are words, not sounds.** A family name like Galathorn carries a meaning ("green-hall crown") the way human surnames once did. Hover any generated name to see what each part evokes.

**Apostrophes are a trap.** Canonical surface-elf names almost never use them. They cluster in drow house names (Do'Urden) and in fan names trying too hard. If your table will tease you about it, they're right to.

**Child names are small.** Nym, Sia, Tev. Two syllables at most, easy for a human-paced childhood friend to shout across a meadow.

## gender_notes_md

The Player's Handbook is explicit that elves see little difference between male and female names, and plenty of canonical names are used by both. In practice, names ending in open vowels (Aelenwe, Naerilla) read female to most modern players, and closed endings (Eryndor, Naelthor) read male. The generator's gender filter follows those leanings, but a meaningful share of the pool is deliberately neutral and appears under any filter. If a name sounds right for your character, the lore is on your side.

## lineage_structure_md

A family name is the part of an elven name that is not chosen, which makes it the part with history in it. Lineages keep their names for thousands of years, long enough that the founding event the name describes (a hall built in a green valley, a vow kept through a winter siege) has usually passed out of living memory even for elves.

Two practical notes for character building. First, the translation custom: elves among humans often go by the Common rendering of their family name, so "Theralion Galathorn" and "Theralion of the Green-Hall Crown" are the same person in different company. Pick whichever fits your campaign's tone, or use both. Second, avoid doubling meanings. If your given name evokes the moon, a moon-themed family name makes the whole thing read like a parody. The generator's meaning hovers exist partly so you can check.

## subfaction_notes_md

The subraces share the naming system but not the accent. High elves (sun and moon elves in the Forgotten Realms) hold closest to formal High Elvish: longer names, older forms, family names that have never needed translating because nobody dares shorten them. Wood elves trim everything; their names sit closer to the land (shorter vowel runs, meanings about rivers and seasons rather than halls and crowns). The drow kept the melody and inverted the politics. A drow's surname is a house name, the house is a political faction, and the matriarchs who run it treat the name as a claim of rank rather than an inheritance. Wood elf, high elf, and [drow](/dnd/drow) naming each get their own dedicated pages as those generators come online.

## dos_and_donts_md

**Do say it aloud three times.** Elven names live in the mouth. If you stumble on Maethirion at the table, take Vaelis instead.

**Do choose the meaning second.** Pick a name your ear likes, then check the hover. "Quiet blade" on a barbarian elf is a better story than a name you chose off a spreadsheet of meanings.

**Do use the child name.** A flashback, a parent NPC, an old friend who refuses to update: "Nym" landing on a 300-year-old wizard is free characterization.

**Don't borrow the famous ones.** Naming your elf Legolas or Drizzt tells the table you ran out of patience, and every joke for the next six sessions writes itself.

**Don't stack apostrophes.** T'hael'andra is not more elven than Thaelandra. It is the same name wearing costume jewelry.

**Don't make every name long.** A party of Quessanthe Sylvaranthalas and Maethirion Ravalineth needs a Nys or a Sael for contrast. Short elven names exist and they hit hard.

## fun_facts_md

The suffix "-iir" in canonical family names like Amakiir is associated with gemstone imagery in Common translations. A jeweler character with an "-iir" family name is a deeper cut than it looks.

An elf who reaches adulthood picks their own adult name, which means every adult elf name you generate here is, in lore terms, a name somebody chose for themselves at a ceremony. Self-reinvention is built into the species.

Elves drop into a trance for four hours instead of sleeping eight. The custom of choosing an adult name reportedly grew from trance visions, which is why some elves treat their name as something they met rather than made.

Using an adult elf's child name without invitation is roughly the social equivalent of using a retired stage name. Some elves smile. Some duel.

## cultural_context_md

D&D's elves are downstream of Tolkien, and so is their sound. The liquid consonants and open vowels that read as "elven" to modern players come from Quenya and Sindarin, the two Elvish languages Tolkien built from Finnish and Welsh bones. Early D&D borrowed the texture, and four editions of Player's Handbooks taught it to everyone else.

What 5e added is structure: the child name, the self-chosen adult name around the hundredth year, and the translatable family name are specific, citable Player's Handbook lore rather than vibes. That structure is what this generator is built around. The pool follows the documented phonetics, the three-name lifecycle drives the child-name mode, and the meanings attached to family names honor the translation custom. None of the names here copy the canonical lists; they are new names written to the same rules, the way an elf naming a child would actually do it.

## famous_examples_md

**Drizzt Do'Urden.** The most famous elf in D&D is a drow; his apostrophed house name marks the Underdark system, not the surface one.

**Corellon Larethian.** The creator deity of elvenkind; the myth of Corellon's spilled blood is where elves say their whole species began.

**Erevan Ilesere.** The elven trickster god, proof that even divine elven names follow the given-plus-family pattern.

**Mialee.** The iconic 3rd-edition wizard, and a good example of a short, sayable elven given name.

**Tanis Half-Elven.** From Dragonlance; his epithet-as-surname shows what happens to naming when an elf lives between two worlds.

## inspiration_sources_md

The [5e elf species page on D&D Beyond](https://www.dndbeyond.com/species/16563-elf) is the canonical starting point and the source for the naming lifecycle. The [Forgotten Realms wiki's elf article](https://forgottenrealms.fandom.com/wiki/Elf) goes deeper on the Tel'Quessir and the Corellon myth, and its [Elven language page](https://forgottenrealms.fandom.com/wiki/Elven_language) is the best free reference for the sound of Elvish. For the roots of the whole aesthetic, the appendices of The Lord of the Rings on Quenya and Sindarin pronunciation remain unmatched.

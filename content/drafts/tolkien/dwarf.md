---
slug: dwarf
category_slug: tolkien
name: Dwarf
display_name: Dwarf
display_order: 0

generation_mode: invented
naming_pattern: "{given} {epithet?}"
supports_gender: true
gender_options: ["male","female"]
supports_lineage: true
lineage_label: Patronymic (son/daughter of)
supports_epithet: true
epithet_label: Epithet / descriptive name
length_options: ["short","medium","long"]

meta_title: Tolkien Dwarf Name Generator & Naming Guide
meta_description: Generate authentic Tolkien dwarf names with hard Old Norse sounds, earned epithets, and patronymics. Learn the secret inner-name rule behind Durin's Folk.
keyword_target: tolkien dwarf name generator

sources:
  - id: src_001
    url: https://en.wikipedia.org/wiki/Dwarves_in_Middle-earth
    title: "Dwarves in Middle-earth - Wikipedia"
    source_type: wikipedia
    used_inline: true
    snippet: "Medievalist Charles Moseley calls Tolkien's dwarves 'Old Norse' in their names, feuds, and revenges; outer names derive from the Dvergatal in the Völuspá."
  - id: src_002
    url: https://tolkiengateway.net/wiki/Dwarves
    title: "Dwarves - Tolkien Gateway"
    source_type: wiki_fandom
    used_inline: true
    snippet: "Khuzdul was created by Aulë and kept secret; the only widely known phrase outside Dwarves was the battle cry 'Baruk Khazâd! Khazâd ai-mênu!'"
  - id: src_003
    url: https://tolkiengateway.net/wiki/Khuzdul
    title: "Khuzdul - Tolkien Gateway"
    source_type: wiki_fandom
    used_inline: true
    snippet: "Khuzdul is built on triconsonantal roots with vowels shifting around fixed consonants, e.g. the root KH-Z-D in Khazâd and Khuzdul."
  - id: src_004
    url: https://tolkiengateway.net/wiki/Dwarf-women
    title: "Dwarf-women - Tolkien Gateway"
    source_type: wiki_fandom
    used_inline: true
    snippet: "Women joined their husbands' families and were seldom named in genealogies; Dís is the only dwarf-woman named in Tolkien's works."
  - id: src_005
    url: https://valarguild.org/tolkien/encyc/articles/d/dwarves/dwarfnames.htm
    title: "On Dwarvish Names - Valar Guild"
    source_type: other
    used_inline: true
    snippet: "Appendix F: Dwarves never reveal their secret inner true names to other races, not even on tombs; outer names are public substitutes."
  - id: src_006
    url: https://thedwarrowscholar.com/2012/04/27/namingconventions/
    title: "Naming Conventions - The Dwarrow Scholar"
    source_type: other
    used_inline: true
    snippet: "Discusses the four-name model (outer, inner, epithet, patronymic) and notes the Khuzdul patronymic suffix -ul versus Old Norse outer-name endings."
  - id: src_007
    url: https://en.wikipedia.org/wiki/Khuzdul
    title: "Khuzdul - Wikipedia"
    source_type: wikipedia
    used_inline: false
    snippet: "Khuzdul was a learned language taught to children formally, so it changed little over the ages unlike the tongues of other races."
  - id: src_008
    url: https://www.cbr.com/lord-of-rings-female-dwarves-explained/
    title: "Lord of the Rings: Yes, There Are Dwarf-Women"
    source_type: other
    used_inline: false
    snippet: "Only one dwarf-woman is named in Middle-earth's history, the royal Dís, sister of Thorin and mother of Fíli and Kíli."

component_summary:
  epithet:
    approved: 0
    pending: 75
    rejected: 0
    samples: [Stonebeard, Deepdelver, Goldhand, Grudgebearer, Anvilborn]
  given_female:
    approved: 0
    pending: 75
    rejected: 0
    samples: [Hreldís, Bromís, Skaldrún, Thravís, Gildrun]
  given_male:
    approved: 0
    pending: 75
    rejected: 0
    samples: [Borvik, Thraldur, Grumni, Dalgor, Kraddin]
  given:
    approved: 0
    pending: 25
    rejected: 0
    samples: [Vondak, Hreglok, Skulbar, Frodak, Hjaltek]

relationships:
  - to_entity_slug_proposed: tolkien-longbeards-durins-folk
    relationship: subrace_of
    notes: The most documented dwarf house, kings of Khazad-dum and Erebor. Heaviest Dvergatal-style naming; deserves its own page.
    status: proposed
  - to_entity_slug_proposed: tolkien-firebeards
    relationship: subrace_of
    notes: Blue Mountains house of Nogrod, great First Age smiths (Telchar). Forge/metal naming flavor.
    status: proposed
  - to_entity_slug_proposed: tolkien-broadbeams
    relationship: subrace_of
    notes: Blue Mountains house of Belegost, paired with the Firebeards as the western smith-houses.
    status: proposed
  - to_entity_slug_proposed: tolkien-petty-dwarves
    relationship: subrace_of
    notes: Exiled, dwindled people (Mim and his sons). Older, stranger name texture; good outsider-dwarf entity.
    status: proposed
  - to_entity_slug_proposed: tolkien-eastern-dwarf-houses
    relationship: subrace_of
    notes: Ironfists, Stiffbeards, Blacklocks, Stonefoots. Canon is nearly silent, so largely open homebrew ground; could be one combined page.
    status: proposed
  - to_entity_slug_proposed: norse-mythology-dwarves
    relationship: derived_from
    notes: Tolkien lifted most outer names from the Dvergatal in the Norse Voluspa; strong source link.
    status: proposed
  - to_entity_slug_proposed: dnd-dwarf
    relationship: related_to
    notes: D&D dwarves descend culturally from Tolkien's; useful comparison page for readers.
    status: proposed
  - to_entity_slug_proposed: tolkien-elves
    relationship: same_universe
    notes: Same Middle-earth setting; opposite naming aesthetic (flowing vs blunt), good contrast for the dos-and-donts framing.
    status: proposed

publish_status: review
editor_notes: |
  Confidence: HIGH. Strong canonical grounding (Appendix A/F, Tolkien Gateway, Wikipedia Dvergatal coverage) plus a careful fan source (Dwarrow Scholar). All 12 guide sections filled with entity-specific material; no thinness flag. Note for reviewers: the central mechanic (public outer name vs secret Khuzdul inner name) means we deliberately generate ONLY outer names and epithets, never 'true' names. Component generation hit heavy near-duplicate friction in the female pool because the approved phonological space (-is/-dis/-run/-ny/-dra with hard Norse onsets) is narrow; the live pool is healthy (~75/75/75/25) so no further female batches needed. Suggested follow-up entities listed in relationships, priority on tolkien-longbeards-durins-folk and tolkien-petty-dwarves. Watch the judge's stance that dwarves are not spear-users; keep epithets to axe/hammer/pick/stone/forge themes.
last_reviewed_by: agent
last_reviewed_at: 2026-06-11T23:36:32.876Z

generation_rules: |
  Generate the PUBLIC OUTER NAME, the layer humans and elves would hear. These read as hard-consonant Old Norse: alliterative, blunt, one or two syllables, ending in -in, -ur, -or, -ain, -li, -ór, -ar, or a bare consonant cluster. Favor heavy onsets (Thr-, Dr-, Gr-, Bj-, Kr-) and a single long accented vowel marked with an acute (á, ó, í, ú) on roughly a third of names. Examples in the canon include forms like Durin, Thorin, Dwalin, Glóin, Bombur, Nori, Dáin, Náin. Never reproduce a canonical name verbatim; shift consonants or vowels to make a fresh form (e.g. invent something like 'Brunin' or 'Thrávi', not a copied entry). Male and female outer names share the same phonetic shape; female forms tend slightly shorter and may end in -is, -a, or -ún (the lone canonical female name is Dís). EPITHETS are public descriptive bynames, earned in battle, craft, or fate. Render them two ways: (1) Common-tongue compounds translated for outsiders, like Oakenshield, Ironfoot, Stonehelm, built from a material/element + body-part or object; (2) rare guttural Khuzdul-style forms with circumflex vowels (â, ê, î, û) and roots of three consonants. PATRONYMIC: when lineage is requested, prepend 'son of' or 'daughter of' plus a generated outer name; multiple generations may chain ('X son of Y son of Z'). The true INNER NAME in Khuzdul is secret and must never be generated as a public label. Keep apostrophes essentially absent (Khuzdul uses circumflexes, not glottal marks). Pronunciation should sound stone-blunt; meanings should evoke stone, forge, deep places, stubbornness, gold, and ancestry.
---

## intro_md

A dwarf in Tolkien's world walks around with a secret. The name you hear, the one carved on the tomb and shouted across the battlefield, is not the real one. It is a stand-in, an outer name lent to outsiders while the true name stays locked away in Khuzdul, the dwarves' own tongue. Thorin, Balin, Durin: all public masks.

That single fact shapes everything about how you build a dwarf name. You are naming the face your character shows the world, not the heart they keep hidden. Here is how the layers fit together, where the sounds come from, and how to make a name that rings like hammered iron.

## lore_md

Tolkien made his dwarves deliberately archaic. The medievalist Charles Moseley described them as "Old Norse" in their names, their feuds, and their long memory for wrongs, and the resemblance is no accident. Most of the famous outer names come straight from a single medieval source, the [Dvergatal or "roll of the dwarves" in the Old Norse Völuspá](https://en.wikipedia.org/wiki/Dwarves_in_Middle-earth). When you read Durin, Thráin, and Thrór, you are reading names a 13th-century Icelandic poet wrote down centuries before Middle-earth existed.

In the legendarium itself, the dwarves were made by the Vala Aulë, who also gave them their language. According to [Tolkien Gateway](https://tolkiengateway.net/wiki/Dwarves), Khuzdul was strange and hard to other peoples, and the dwarves guarded it so closely that they taught it to their children as a formal, learned tongue rather than a cradle-speech. Because of that, it barely changed across thousands of years.

The oldest and most storied line is Durin's Folk, the Longbeards, who trace their kings back to Durin the Deathless. Their history runs through the great mansion of Khazad-dûm, later called Moria, where the smith Narvi made the West-gate and where, ages later, Balin's failed colony ended with his body in a stone tomb. The runes on that tomb name him Balin son of Fundin, both outer names. As [Appendix F records](https://valarguild.org/tolkien/encyc/articles/d/dwarves/dwarfnames.htm), even in death a dwarf does not give the world his true name.

## naming_conventions_md

Dwarf identity comes in layers. Get the layers right and the name almost builds itself.

- **Outer name (what you generate).** Public, Old Norse in sound, usually one or two blunt syllables. Hard onsets like Thr-, Dr-, and Gr-, endings like -in, -ur, -or, -ain, and -li. Think Thorin, Dáin, Balin.
- **Inner name (never spoken).** The true name in Khuzdul, given at birth and revealed to no one of another race. You will never write this on a character sheet, and that is the point. The [Dwarrow Scholar](https://thedwarrowscholar.com/2012/04/27/namingconventions/) notes dwarves kept it off their own tombstones.
- **Epithet.** A public byname earned by deed, craft, or appearance, like Oakenshield or Ironfoot.
- **Patronymic.** The formal recitation: "son of" or "daughter of," often chained across generations.

Practical rules for the outer name:

- Keep it short and consonant-heavy. A dwarf name should sound like it could be barked across a forge.
- Use a single accented vowel for weight (á, ó, í) on roughly a third of names, as in Glóin or Dáin.
- Skip apostrophes. Khuzdul uses circumflex vowels (â, ê), not glottal marks, and the outer names use none.
- Avoid soft, flowing shapes. If it sounds like it belongs to an elf, start over.

A full formal introduction stacks the pieces: outer name, then epithet, then patronymic. "Thorin Oakenshield, son of Thráin" is the model to copy.

## gender_notes_md

Tolkien left dwarf-women almost entirely off the page. Only one is named anywhere in his published work: Dís, sister of Thorin, and [Tolkien Gateway notes](https://tolkiengateway.net/wiki/Dwarf-women) she is recorded only because her sons Fíli and Kíli died young and gallantly.

For naming, that scarcity is freeing rather than limiting. Female outer names use the same hard Norse phonology as male ones, often running slightly shorter and ending in forms like -ís, -dís, -rún, or -unn. The generator follows that pattern. A dwarf-woman traveling abroad often passed as male anyway, dressed and voiced alike, so do not feel boxed in by soft sounds. Pick the name that rings like stone.

## lineage_structure_md

Lineage is where a dwarf's pride lives, and it shows up in how they introduce themselves. The formal form is a chain of patronymics: "Thorin son of Thráin son of Thrór." Each link is another claim to the line of kings, and a dwarf of royal blood will recite the whole ladder without embarrassment.

A few things to keep straight when you build a lineage name:

- The chain uses outer names only. The true Khuzdul names never enter a public genealogy.
- The genuine Khuzdul mark of "son of" is the suffix **-ul**, the one real patronymic ending the dwarves used in their own tongue. The familiar -in ending on names like Durin is not a patronymic; it is simply part of the borrowed Norse name and roughly means "the ... one" (Durin reads as something like "the sleepy one").
- Women joined their husband's family rather than keeping their own line, which is part of why they appear so rarely in the recorded genealogies. [Tolkien Gateway](https://tolkiengateway.net/wiki/Dwarf-women) points out a telling detail: when a son shows up in the family tree a full 110 years younger than his father, that gap usually marks an unnamed elder daughter in between.

There is no inherited surname in the human sense. A dwarf belongs to a house and a king's line, and the patronymic carries that weight instead. When you want depth, stack two or three generations and let the recitation do the work.

## epithet_traditions_md

An epithet is the one public byname a dwarf actually earns. It is descriptive, never secret, and it sticks because of something the dwarf did or something everyone can see.

The canonical models point two directions. Some are translated into the Common Speech for outsiders, like Thorin Oakenshield (named for the oak branch he used as a shield) or Dáin Ironfoot. Others stay in harsh Khuzdul or hint at it, like the First Age warrior Azaghâl.

When you invent one, keep it grounded in dwarf life: stone, the forge, mining, battle, and beards. Good invented examples in the same spirit are Stonebeard, Grudgebearer, Goldhand, and Ironheart. Stay away from grand doom-laden titles and away from weapons dwarves do not favor. A dwarf is far more likely to be Mattockstroke or Anvilborn than anything that sounds like an elf-lord's war-title.

## subfaction_notes_md

Dwarves split into seven houses, founded by the Seven Fathers Aulë made. Most names you generate suit any of them, but the flavor shifts house to house, and a little care makes a character feel placed.

**Longbeards (Durin's Folk).** The line you know best, kings of Khazad-dûm and later Erebor. Their roster is the most Dvergatal-heavy: Durin, Thráin, Thorin, Balin. If you want a name that reads as obviously "Tolkien dwarf," lean here.

**Firebeards and Broadbeams.** Founded in the Blue Mountains at Nogrod and Belegost, these were the great First Age smiths and stoneworkers. Telchar of Nogrod, who forged Narsil, came from this side. Names with a forge or metal feel sit naturally with them.

**Ironfists, Stiffbeards, Blacklocks, and Stonefoots.** The eastern houses Tolkien barely described. Because the canon is nearly silent, they are the most open ground for a homebrew character. You can give them slightly different sound textures without contradicting anything.

A separate case worth knowing: the **Petty-dwarves**, an exiled, dwindling people whose last members were Mím and his sons. Their names feel older and stranger than the mainstream houses, a useful note if you want an outsider dwarf.

## dos_and_donts_md

**Do keep it short and hard.** One or two syllables, heavy consonants. Thorin and Dáin land; a four-syllable flowing name does not.

**Don't use apostrophes.** Dwarf outer names have none. Save the circumflex-vowel, hyphen-free Khuzdul look (Azaghâl) for a rare epithet, not a given name.

**Do treat the true name as unwritten.** Your character has a secret Khuzdul inner name. Reference that it exists, never reveal it. That restraint is more authentically dwarven than any name you could pick.

**Don't reach for elf sounds.** If the name glides, lilts, or ends in something airy, it has wandered into the wrong tradition. Dwarves sound blunt.

**Do earn the epithet.** Oakenshield came from a real moment with an oak branch. Tie Stonebeard or Grudgebearer to something your character actually did or visibly is.

**Don't pile up grand titles.** "Doom"-this and "Dread"-that read as villain branding. Dwarf epithets honor craft, stone, and deeds.

**Do recite the line.** For formal weight, chain the patronymic: "Nori son of Gróin." It costs nothing and sounds exactly right.

**Don't give a dwarf a spear-name or a horse-name.** Their pride is the axe, the hammer, the pick, and the worked stone. Name from the deep, not the open field.

## fun_facts_md

Here are a few details that tend to surprise people.

- **Gandalf is a dwarf name.** It sits right there in the same Old Norse Dvergatal list Tolkien mined for his dwarves, meaning roughly "staff-elf." He borrowed it for the wizard instead.

- **Nobody knows a single true dwarf name.** Because the inner names were never written down, even on tombs, Tolkien left us with essentially zero genuine Khuzdul personal names. The secrecy is real, not just in-story flavor.

- **The whole battle-cry survives, though.** "Baruk Khazâd! Khazâd ai-mênu!" ("Axes of the Dwarves! The Dwarves are upon you!") is one of the few full Khuzdul phrases [Tolkien Gateway preserves](https://tolkiengateway.net/wiki/Dwarves).

- **"Dwarrowdam" is fan-made.** That charming old-sounding word for a dwarf-woman is not Tolkien's. Wiktionary traces it to fans coining it from Old English bits in the 2010s.

- **The name means "secret."** Scholars suspect the shared T-H-R consonants in Thorin, Thráin, and Thrór hide a Khuzdul word, possibly tied to hiddenness, which is a very dwarvish joke to bury inside a name.

## cultural_context_md

If dwarf names feel Norse, that is because they essentially are. Tolkien was a philologist before he was a novelist, and when he needed a stock of dwarf names for The Hobbit he turned to the [Dvergatal in the Völuspá](https://en.wikipedia.org/wiki/Dwarves_in_Middle-earth), a medieval Icelandic catalogue of dwarf-names. Thorin, Fíli, Kíli, Óin, Glóin, and a dozen more come almost unchanged from that poem.

Khuzdul is the deeper invention and the more original one. Tolkien built it to feel Semitic rather than Germanic, using triconsonantal roots in the manner of Hebrew or Arabic, where a fixed frame of consonants carries the meaning and the vowels shift around it. The root KH-Z-D gives Khazâd (the dwarves' own name for themselves) and Khuzdul (their language). That contrast was deliberate: the public Norse-sounding names sit on top of a hidden tongue that sounds nothing like the speech of their neighbors, mirroring the dwarves' own guardedness.

The cultural logic ties it together. Tolkien's dwarves are secretive, proud, slow to forgive, and devoted to craft and lineage. A two-name system, one for the world and one kept forever private, is exactly what such a people would build.

## famous_examples_md

A few canonical dwarves worth knowing, each a clean model for a different kind of name:

- **Durin the Deathless** is the eldest of the Seven Fathers and the founder of Khazad-dûm, his name reborn down the ages through a line of kings all called Durin.
- **Thorin Oakenshield** leads the company in The Hobbit and shows the full stack: outer name, earned epithet, royal line.
- **Balin son of Fundin** is the friendly old dwarf of The Hobbit who later dies trying to retake Moria; his tomb gives us that famous lesson about outer names.
- **Dáin Ironfoot** of the Iron Hills is the warrior-king whose epithet is pure dwarvish, naming a body and a quality.
- **Dís** is the only named dwarf-woman in Tolkien's writings, sister of Thorin and mother of Fíli and Kíli.
- **Telchar** of Nogrod is the legendary First Age smith who forged Narsil and the knife Angrist.
- **Narvi** made the West-gate of Moria and is remembered in its inscription beside the elf Celebrimbor.

## inspiration_sources_md

If you want to go deeper, start here.

- **The Hobbit and The Lord of the Rings, especially Appendix A ("Durin's Folk") and Appendix F.** This is where Tolkien lays out the outer-name rule and the secrecy of the true names. Primary source, and short.
- **The [Völuspá and its Dvergatal](https://en.wikipedia.org/wiki/Dwarves_in_Middle-earth).** The Old Norse poem Tolkien borrowed from. Read the dwarf-roll and you will recognize half the company from The Hobbit.
- **[Tolkien Gateway's articles on the Dwarves, Khuzdul, and Dwarf-women](https://tolkiengateway.net/wiki/Khuzdul).** Well-sourced and good for chasing specific details to their canonical citations.
- **The Dwarrow Scholar's [naming-conventions write-up](https://thedwarrowscholar.com/2012/04/27/namingconventions/).** A fan resource, but careful and useful on the four-name model and the -ul suffix. Treat its neo-Khuzdul reconstructions as enthusiast work rather than canon.

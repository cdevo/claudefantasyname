---
slug: drow
category_slug: dnd
name: Drow
display_name: Drow
display_order: 0

generation_mode: invented
naming_pattern: "{given} {family}"
supports_gender: true
gender_options: ["male","female"]
supports_lineage: true
lineage_label: House
supports_epithet: true
epithet_label: Title
length_options: ["short","medium","long"]

meta_title: D&D Drow Name Generator & Naming Guide
meta_description: Generate authentic D&D drow names with House surnames and titles. Learn the elegant-but-dangerous sound, gender rules, and Lolthite naming conventions of the dark elves.
keyword_target: drow name generator

sources:
  - id: src_001
    url: https://forgottenrealms.fandom.com/wiki/Drow
    title: "Drow | Forgotten Realms Wiki | Fandom"
    source_type: wiki_fandom
    used_inline: true
    snippet: "Comprehensive lore on drow biology, the Lolthite matriarchal theocracy, station-obsessed culture, and the schism that drove dark elves into the Underdark."
  - id: src_002
    url: https://forgottenrealms.fandom.com/wiki/List_of_drow_houses
    title: "List of drow houses | Forgotten Realms Wiki | Fandom"
    source_type: wiki_fandom
    used_inline: true
    snippet: "Ranked roster of noble houses across Menzoberranzan and Ched Nasad, sourced to TSR/WotC campaign products, showing house-name construction patterns."
  - id: src_003
    url: https://www.dndbeyond.com/posts/1028-welcome-to-menzoberranzan-the-drow-city-of
    title: "Welcome to Menzoberranzan, the Drow City of Intrigue | D&D Beyond"
    source_type: official_lore
    used_inline: true
    snippet: "Official WotC overview of Menzoberranzan's academies (Sorcere, Arach-Tinilith), gendered station, and figures like Zaknafein, Gromph, and Jarlaxle."
  - id: src_004
    url: https://mythopedia.com/name-generator/dnd-drow-names/
    title: "Drow Names â€“ Dungeons & Dragons | Mythopedia"
    source_type: other
    used_inline: true
    snippet: "Notes prefix/suffix morphology of drow names with meaning-bearing elements and harsh sibilant phonetics."
  - id: src_005
    url: https://www.fantasynamegenerators.com/dnd-drow-names.php
    title: "Drow names - Dungeons & Dragons | Fantasy Name Generators"
    source_type: other
    used_inline: false
    snippet: "Describes drow names as melodic elven roots roughened by harsher elements, with separate first-name and surname categories that both carry meaning."
  - id: src_006
    url: https://taverncrowd.com/drow-name-generator
    title: "Drow Name Generator | Tavern Crowd"
    source_type: other
    used_inline: false
    snippet: "Contrasts longer, elaborate female names with harder-consonant, shorter male names tied to the matriarchal power structure."
  - id: src_007
    url: https://en.wikipedia.org/wiki/Menzoberranzan
    title: "Menzoberranzan - Wikipedia"
    source_type: wikipedia
    used_inline: false
    snippet: "Encyclopedic background on the drow city of Menzoberranzan as setting for Salvatore's Dark Elf novels and the ruling council of matron mothers."

component_summary:
  given_male:
    approved: 0
    pending: 75
    rejected: 0
    samples: [Vraeth, Szorin, Kelnaut, Tolm, Yrnaszul]
  given_female:
    approved: 0
    pending: 75
    rejected: 0
    samples: [Zylvaeris, Maelindra, Ssirenya, Quavinneth, Velsharra]
  family:
    approved: 0
    pending: 75
    rejected: 0
    samples: [Nrissin, Von'dreth, Maelarr, Szauvin, Tlar'goth]
  given:
    approved: 0
    pending: 25
    rejected: 0
    samples: [Silvaen, Zaeloth, Naerith, Olarae, Thissivel]

relationships:
  - to_entity_slug_proposed: dnd-elf
    relationship: subrace_of
    notes: Drow are dark elves, a subrace within the broader D&D elf family; their names share elven vowel and liquid roots before roughening.
    status: proposed
  - to_entity_slug_proposed: dnd-high-elf
    relationship: related_to
    notes: Sister elven lineage; useful contrast page for the soft surface-elf sound drow names deliberately corrupt.
    status: proposed
  - to_entity_slug_proposed: dnd-drow-house
    relationship: parent_of
    notes: House surnames could anchor a dedicated component page given the 75 family components and rich House-naming tradition.
    status: proposed
  - to_entity_slug_proposed: forgotten-realms
    relationship: same_universe
    notes: Drow, Menzoberranzan, and Lolth are all Forgotten Realms canon.
    status: proposed
  - to_entity_slug_proposed: eilistraee-drow
    relationship: variant_of
    notes: Surface good-aligned drow whose names soften the sibilants; viable variant entity if demand supports it.
    status: proposed

publish_status: review
editor_notes: |
  High confidence overall. Entity is content-rich; no sections were left empty, so no thinness flag. Component pools are healthy: 75 given_male, 75 given_female, 75 family, 25 gender-neutral given. Phonetic/near-duplicate rejection rate was elevated for given names (many collisions on -dris, Briz-, Phael-, Sz-, -zael clusters), so the dedup threshold is working but future top-ups should diversify onset consonants early. Female given names skewed almost entirely to the 'long' bucket per the matriarchal length rule; consider seeding a few medium-length female forms if the generator needs more variety at shorter lengths. Suggested follow-up entities: a dedicated drow House-surname page (parent_of above), an Eilistraee/Vhaeraun good-drow variant, and a Menzoberranzan-vs-Ched-Nasad city-tradition split if sourcing depth allows. Watch: titles are rank-based, not earned bynames; keep judge calibrated so descriptive epithets only attach to renegade characters.
last_reviewed_by: agent
last_reviewed_at: 2026-06-11T22:51:07.798Z

generation_rules: |
  Build a full drow name as {given} {family}, optionally prefixed by a Title for high-station characters. GIVEN names blend melodic elven vowels with harsh sibilants and hard consonants; favor liquid l/r, hissing s/z/zz, and clipped k/t/d. Female given names run longer and more ornate (3-4 syllables, weighty endings) reflecting their rule of the matriarchal theocracy; aim for invented forms in the spirit of Quenthel, Vierna, or Yvonnel. Male given names run shorter with harder consonants (1-3 syllables), in the spirit of Drizzt, Ryld, or Nalfein. Construct most given names from meaning-bearing prefix plus suffix elements so each encodes a compact gloss. FAMILY/House names are noble lineage surnames, often two syllables or a contracted compound, frequently broken by a single apostrophe and sometimes built as two words; invent in the spirit of Do'Urden, Baenre, Faen Tlabbar, or Oblodra. A character belongs to one House; exiles keep a shamed House name. TITLE is drawn from rank within the Lolthite hierarchy (Matron Mother, High Priestess, Archmage, Weapon Master), not earned descriptive nicknames. Use at most one apostrophe per name. Never reuse a canonical name verbatim; generate fresh forms to the same phonetic rules. Short = punchy 1-2 syllable given names; medium = 6-9 letters; long = elaborate 4+ syllable female names or compound surnames.
---

## intro_md

A drow name is a weapon and a warning. Say it aloud and you hear two things at once: the liquid music of elven speech and the hiss of something venomous underneath. That tension is the whole point. The dark elves of the [Underdark](https://forgottenrealms.fandom.com/wiki/Drow) carry names that sound beautiful and dangerous in the same breath, and every one of them announces a House before it announces a person.

Your drow needs a given name, a House name, and (if they hold rank) a title earned in the service of the Spider Queen. Here is how those pieces fit together, and how to build a name that sounds like it belongs in Menzoberranzan.

## lore_md

The drow did not start underground. According to [Forgotten Realms lore](https://forgottenrealms.fandom.com/wiki/Drow), the dark elves were driven below after a long schism among the elves, and the surface they lost still echoes in the shape of their names. The vowels stayed. The sweetness curdled.

What grew in the dark was a society organized around a single goddess and a single obsession. [Lolth, the Spider Queen](https://forgottenrealms.fandom.com/wiki/Drow), sits at the center of drow faith, and her clergy of female priestesses sit at the center of drow power. Cities like [Menzoberranzan](https://www.dndbeyond.com/posts/1028-welcome-to-menzoberranzan-the-drow-city-of) run on a brutal logic of station. Noble Houses claw their way up a ranked ladder, assassinate the House above them when they can manage it cleanly, and erase the losers from record entirely. A drow's name sits inside that machine. It tells other drow where you stand and whose protection you carry.

The academies sharpen the point further. Young males train for war at Melee-Magthere or for sorcery at [Sorcere](https://www.dndbeyond.com/posts/1028-welcome-to-menzoberranzan-the-drow-city-of), while females enter Arach-Tinilith to serve Lolth directly. The name you wear when you arrive predicts the corridor you walk for the next two centuries. Defy the goddess and the city does not merely kill you. It strikes your name from the chronicles, the way the city tried to forget the renegades who walked out into the wider world and refused to crawl back.

## naming_conventions_md

A standard drow name has two parts: a personal given name and a noble House surname, written as **{given} {family}**. Drizzt Do'Urden follows the pattern. So does Gromph Baenre.

The sound is the craft. Drow names blend three things, as [Mythopedia notes](https://mythopedia.com/name-generator/dnd-drow-names/) about their prefix-and-suffix construction:

- **Liquid consonants** (l, r) carry the elven inheritance.
- **Sibilants** (s, z, and the doubled zz) carry the menace.
- **Hard stops** (k, t, d) snap the syllables shut.

Most given names are built from meaning-bearing pieces, a prefix glued to a suffix, so a single name encodes a compact idea. Think of a prefix that means "beloved" or "lightning" fused to a suffix that means "illusionist" or "lover." The result reads as one word but carries a small sentence inside it.

A few practical rules for building your own:

- **Keep one apostrophe at most.** House names like Do'Urden earn their break with a single mark, not three.
- **Let females run long.** Three or four syllables with a weighty ending suits a priestess.
- **Let males stay short and sharp.** One to three syllables, harder consonants.
- **End on a vowel or a soft liquid** when you want elegance, on a hard stop when you want threat.

Don't copy a famous drow outright. Build a fresh name to the same rules. "Velkith" and "Maelindra" sound right without borrowing anyone's identity.

## gender_notes_md

Drow naming splits hard along gender, and the split mirrors who holds power. In a society ruled by priestesses of Lolth, female names take the weight. They run longer and more ornate, three or four syllables with a heavy, ceremonial finish, the kind of name a high priestess wears like a crown.

Male names sit lower and sound it. They tend to be short and consonant-heavy, one to three syllables built for a warrior or a wizard who answers to the women above him. [Tavern Crowd](https://taverncrowd.com/drow-name-generator) draws the same contrast. If your character is female and you want her to sound like she commands a temple, give her syllables. If he is male and meant to sound like a blade, take them away.

## lineage_structure_md

The House name is the load-bearing part of a drow identity. Drop the given name and another drow still knows roughly who you are, because the House tells them your rank, your allies, and your enemies. The [list of drow Houses](https://forgottenrealms.fandom.com/wiki/List_of_drow_houses) reads like a leaderboard, because that is exactly what it is.

House names come in a few shapes:

- **Contracted compounds** broken by a single apostrophe, like Do'Urden.
- **Single weighty words**, like Baenre or Oblodra.
- **Two-word names** with a noble particle, in the spirit of Faen Tlabbar or Barrison Del'Armgo.

When you invent one, aim for a unit that feels heavier than the given name beside it. "Sszindril," "Khaz'roleth," and "Vraszuldar" all sound like things you inherit, not things you are called by friends.

One point about belonging matters more than the rest: a House name is membership, not decoration. Commoners may have no recognized House at all. Exiles keep theirs and wear it as a brand. When Drizzt Do'Urden walks the surface, the name Do'Urden does not protect him. It marks him as the runaway son of a fallen House, a reminder he cannot set down. If your character is an outcast, the House name is where their shame lives.

## epithet_traditions_md

Drow titles are not nicknames. They are ranks, and you do not pick them. The hierarchy of Lolth hands them out, and they sit in front of the name like a banner.

A few you will meet in the city:

- **Matron Mother**, the ruler of a noble House.
- **High Priestess of Lolth**, senior clergy.
- **Archmage of Menzoberranzan**, the most powerful male wizard in the city, a station Gromph Baenre held for centuries.
- **Weapon Master**, the House's deadliest blade.

Use a title only when your character has the standing to back it. A Matron Mother outranks almost everyone she meets, and the title does the talking before she opens her mouth. Renegades are the exception. Cut loose from the hierarchy, they pick up descriptive bynames out in the world, the kind earned by deed rather than granted by rank.

## subfaction_notes_md

Not every drow bows to the Spider Queen, and the dissenters sound different.

**Lolthite city drow** carry the full menace. Names from Menzoberranzan and rival cities lean into the sibilants and the apostrophe-broken Houses, because the culture that made them prizes cruelty as a virtue. This is the default flavor most players want.

**Followers of Eilistraee**, the goddess of the drow who returned to the surface, soften the edges. These are the dark elves trying to live in moonlight rather than spider-shadow, and their names often keep the elven music while dropping some of the hiss. If you are building a good-aligned drow, ease back on the doubled z and the hard stops.

**Followers of Vhaeraun**, the masked god of drow who want the surface but not the surrender, sit between the two. Their names keep an edge but trade temple weight for something leaner and more conspiratorial.

City tradition matters too. The Houses of [Menzoberranzan](https://en.wikipedia.org/wiki/Menzoberranzan) and the now-fallen Ched Nasad developed their own House-name habits, so two drow of equal rank can sound subtly off from each other depending on which cavern raised them. If your table runs a specific city, match its roster of Houses rather than mixing freely.

## dos_and_donts_md

**Do build the name from two parts.** A given name plus a House name is the baseline. "Maelindra Sszindril" reads as drow at a glance.

**Don't copy a canonical name.** Drizzt, Pharaun, and Jarlaxle are taken. Borrow the sound, not the spelling. "Velkith" gives you the same texture without the baggage.

**Do match length to gender.** Long and ornate for a priestess, short and hard for a warrior son. "Zylvaeris" feels female. "Vex" feels male. The contrast is the system working.

**Don't drown the name in apostrophes.** One mark is plenty. "Khaz'roleth" works. A name with three apostrophes looks like a typo, not a House.

**Do let the meaning show through.** Drow names are built from meaning-bearing pieces, so a name glossed as "beloved illusionist" or "lightning lover" rewards a player who knows the translation. Pick a gloss and build toward it.

**Don't reach for soft, flowing surface-elf sounds unless your drow follows Eilistraee.** A Lolthite drow named like a woodland elf sounds wrong, and your table will feel it even if they cannot say why.

**Do use a title only when it is earned.** Matron Mother and Archmage carry real weight in the fiction. Slap one on a commoner and you have told a lie the setting will not support.

**Don't forget the House is identity.** If your drow is an exile, the House name is the wound they carry, not a detail to skip.

## fun_facts_md

**The doubled letters are doing real work.** The double-z in a name like Drizzt is not decoration. It pushes the hiss to the front of the sound, which is why so many menacing drow names lean on zz and ss.

**Male names are short on purpose.** In a culture where males serve, their names carry less ceremonial weight than female names by design. The grammar of the language encodes the social hierarchy.

**A House name can outlive a House.** When a noble House is destroyed in Menzoberranzan, its name is meant to be erased from record. Survivors who keep using it are making a dangerous political statement.

**Exile does not strip the surname.** A renegade keeps the House name and wears it as a scar. The most famous drow in fantasy is known by the very name that marks him a traitor at home.

**Good drow sound softer for a reason.** Worshippers of Eilistraee drop some of the harsh sibilants, so a name's gentleness can quietly signal which god a dark elf serves.

## cultural_context_md

The drow are the invention of the [Dungeons & Dragons](https://forgottenrealms.fandom.com/wiki/Drow) team, drawn from a scrap of European folklore about "dark elves" and then built out into something far larger by decades of campaign material and fiction. The word itself comes from a Scots and Northern English term for a kind of underground fey.

What made the drow a phenomenon was the writing of R.A. Salvatore, whose Dark Elf novels turned Menzoberranzan from a dungeon entry into a fully realized city of intrigue. Most of what a modern player pictures when they hear "drow", the spider goddess, the matriarchal Houses, the academies of war and sorcery, comes through that body of work and the WotC products around it, as the [D&D Beyond city guide](https://www.dndbeyond.com/posts/1028-welcome-to-menzoberranzan-the-drow-city-of) lays out.

The naming style reflects the design goal exactly. Drow share linguistic roots with the surface elves, so their names had to sound related, [recognizably elven](https://www.fantasynamegenerators.com/dnd-drow-names.php) in their vowels and liquids. But they also had to sound corrupted, which is where the sibilants and hard stops and apostrophes come in. The names are elf music played in a minor key. Once you hear that, you can build a drow name by ear.

## famous_examples_md

**Drizzt Do'Urden** is the renegade ranger who walked out of Menzoberranzan and became the most recognizable drow in fantasy, the model for the noble outcast.

**Quenthel Baenre** serves as a high priestess of Lolth and a power in the city's ruling House, a study in how far female ambition reaches in drow society.

**Pharaun Mizzrym** is the silver-tongued wizard of the War of the Spider Queen novels, proof that a male drow survives on cleverness rather than rank.

**Jarlaxle** is the freebooting mercenary who built power outside the House system entirely, which is why he often goes by a single name.

**Zaknafein** is Drizzt's father and weapon master, a warrior whose conscience put him at odds with everything his House stood for.

**Gromph Baenre** held the title of Archmage of Menzoberranzan for centuries, the most powerful male wizard in a city that keeps males on a short leash.

## inspiration_sources_md

**R.A. Salvatore's Dark Elf trilogy** (*Homeland*, *Exile*, *Sojourn*) is the place to start. It builds Menzoberranzan from the inside and gives you the best ear for how drow names sound in use.

**The [Forgotten Realms Wiki entry on the drow](https://forgottenrealms.fandom.com/wiki/Drow)** covers biology, faith, and the structure of Lolthite society in one place.

**The [list of drow Houses](https://forgottenrealms.fandom.com/wiki/List_of_drow_houses)** is the single best reference for House-name construction, with rankings sourced to the original campaign products.

**The [D&D Beyond guide to Menzoberranzan](https://www.dndbeyond.com/posts/1028-welcome-to-menzoberranzan-the-drow-city-of)** is a clean official overview of the city, its academies, and its major figures.

**[Mythopedia's drow names page](https://mythopedia.com/name-generator/dnd-drow-names/)** is useful for understanding the prefix-and-suffix meaning behind the sounds.

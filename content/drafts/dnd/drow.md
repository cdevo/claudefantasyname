---
slug: drow
category_slug: dnd
name: Drow
display_name: D&D Drow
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

meta_title: D&D Drow Name Generator | Dark Elf Names & Houses
meta_description: Generate authentic D&D drow names with House surnames and titles. Build melodic, menacing dark elf names by gender and length, with a full naming guide.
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
    title: "Drow Names – Dungeons & Dragons | Mythopedia"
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
    used_inline: true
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
    notes: Drow are a subterranean offshoot of the elven (Tel'Quessir) peoples; names share elven vowel music.
    status: proposed
  - to_entity_slug_proposed: dnd-high-elf
    relationship: related_to
    notes: Surface elf kin from whom the drow split; useful contrast for softer name styles.
    status: proposed
  - to_entity_slug_proposed: dnd-drow-house
    relationship: parent_of
    notes: Noble House surnames could become their own component-focused entity (Menzoberranzan vs Ched Nasad traditions).
    status: proposed
  - to_entity_slug_proposed: forgotten-realms
    relationship: same_universe
    notes: Drow lore sits inside the Forgotten Realms setting; Menzoberranzan is the flagship city.
    status: proposed
  - to_entity_slug_proposed: dnd-duergar
    relationship: rivals_with
    notes: Fellow Underdark power; useful for harsh-consonant contrast and shared subterranean culture.
    status: proposed

publish_status: review
editor_notes: |
  Confidence HIGH on core config and naming pattern: {given} {family} with optional Title is well sourced across wiki, official WotC, and generator references. Gender split (longer ornate female, shorter harder male) is consistent across src_001/003/006. Component pools are healthy: given_male 75, given_female 75, family 75, plus 25 neutral given — no padding needed. NOTE: the 25 generic 'given' entries should be audited; drow given names are strongly gendered, so consider reassigning these to male/female or reserving them for surface Eilistraee/Vhaeraun worshippers where menace softens. PROSE rewritten 2026-06-15 to match content/exemplars/drow.md (DM-voice, flexible sections, relaxed canon per operator decision) with a light pass of inline citations. DEFERRED: a dedicated Title/epithet component pool was not counted here — current titles are handled as a small fixed roster (Matron Mother, High Priestess, Archmage, Weapon Master); if epithet filtering grows, build a proper title pool. Suggested follow-up entities: dnd-drow-house (House-surname focus), dnd-elf and dnd-high-elf (kinship + contrast), dnd-duergar (Underdark sibling).
last_reviewed_by: agent
last_reviewed_at: 2026-06-12T19:25:08.155Z

generation_rules: |
  Build a full drow name as {given} {family}, optionally prefixed by a Title for high-station characters. GIVEN names blend melodic elven vowels with harsh sibilants and hard consonants; favor liquid l/r, hissing s/z/zz, and clipped k/t/d. Female given names run longer and more ornate (3-4 syllables, weighty endings) reflecting their rule of the matriarchal theocracy; aim for invented forms in the spirit of Quenthel, Vierna, or Yvonnel. Male given names run shorter with harder consonants (1-3 syllables), in the spirit of Drizzt, Ryld, or Nalfein. Construct most given names from meaning-bearing prefix plus suffix elements so each encodes a compact gloss. FAMILY/House names are noble lineage surnames, often two syllables or a contracted compound, frequently broken by a single apostrophe and sometimes built as two words; invent in the spirit of Do'Urden, Baenre, Faen Tlabbar, or Oblodra. A character belongs to one House; exiles keep a shamed House name. TITLE is drawn from rank within the Lolthite hierarchy (Matron Mother, High Priestess, Archmage, Weapon Master), not earned descriptive nicknames. Use at most one apostrophe per name. Never reuse a canonical name verbatim; generate fresh forms to the same phonetic rules. Short = punchy 1-2 syllable given names; medium = 6-9 letters; long = elaborate 4+ syllable female names or compound surnames.
---

A good drow name should feel like silk sliding over a dagger.

At first, it sounds elegant. Almost musical. Then the consonants catch. A hiss here. A hard stop there. Suddenly the name is no longer just pretty; it has teeth.

That is the heart of drow naming.

Drow are elves, but not the kind who sing beneath moonlit branches and give their children names like drifting leaves. These are the dark elves of the Underdark: exiled, ambitious, spider-haunted, and raised in cities where family names are weapons and rank is measured in blood.

A full drow name usually has three layers:

1. **A given name** — the individual.
2. **A House name** — the bloodline, faction, or social leash.
3. **A title** — if they have clawed high enough to deserve one.

The trick is not just making something that sounds "fantasy." The trick is making a name that feels like it belongs in a city where every polite bow might hide an assassination attempt.

Let's descend.

## The Lore Behind Drow Names

The drow were once kin to the surface elves. Then came exile, darkness, and the long fall into the [Underdark](https://forgottenrealms.fandom.com/wiki/Drow).

There, beneath the world, they built cities in caverns large enough to swallow kingdoms. Black stone towers. Spider-silk bridges. Noble estates lit by cold faerie fire. The most famous of these cities is [**Menzoberranzan**](https://en.wikipedia.org/wiki/Menzoberranzan), a place where beauty and cruelty sit at the same table and both are expected to use the correct fork.

Drow society is ruled by hierarchy. At the top stands **Lolth**, the Spider Queen: goddess of ambition, chaos, cruelty, and betrayal. Under her, noble Houses compete for position in a system where advancement is brutally simple.

If you want to rise, destroy the House above you.

Do it cleanly, and the city rewards you. Fail, and your own House may be erased so completely that even your name becomes poison.

That is why drow names matter.

In many fantasy cultures, a family name tells people where you come from. Among the drow, it tells them how dangerous you are allowed to be. A House name is not decoration. It is armor, pedigree, threat, and target painted on the same shield.

When you name a drow character, you are not just picking syllables.

You are choosing the weight they carry through the Underdark.

## The Basic Drow Naming Formula

Most full drow names follow a simple structure:

**Given Name + House Name**

The most famous example is:

**Drizzt Do'Urden**

"Drizzt" is the individual. "Do'Urden" is the House.

That formula gives you the foundation for most drow characters, whether they are noble priestesses, exiled swordmasters, ambitious wizards, spies, assassins, or surface-dwelling renegades trying very hard not to be recognized.

The easiest way to build a drow name is to think in two pieces:

* The **given name** should sound personal, sharp, and memorable.
* The **House name** should sound older, heavier, and more political.

A drow's first name is the blade.

Their House name is the hand holding it.

## What Drow Names Should Sound Like

Drow names live in tension.

They should keep enough elven grace to remind you where they came from, but they should also carry the venom of what they became ([the prefix-and-suffix sound is worth a listen](https://mythopedia.com/name-generator/dnd-drow-names/)).

A good drow name often mixes three kinds of sounds:

### 1. Flowing elven sounds

Use letters like:

**l, r, ae, ia, en, th, ra**

These keep the name elegant and ancient.

Examples of this style:

* Lirael
* Quenthel
* Ilvara
* Zarrael

These sounds are the music beneath the menace.

### 2. Hissing venom sounds

Use letters like:

**s, z, ss, zz, x, zh**

These give drow names their serpentine, spiderlike quality.

Examples:

* Drizzt
* Sszindra
* Zesstra
* Xullrae

The hiss should feel deliberate, like a whispered threat in a temple corridor.

### 3. Hard stopping sounds

Use letters like:

**k, t, d, g, v, ph**

These make the name snap shut.

Examples:

* Zaknafein
* Ryld
* Gromph
* Vornak

These are the sounds that turn elegance into danger.

A surface elf name might drift like a song.

A drow name should move like a song that knows where the knife is hidden.

## How to Create a Drow Given Name

The simplest method is to combine a dark, elegant first sound with a sharper ending.

Start with a front piece:

* Zil
* Szin
* Vhaer
* Il
* Quen
* Dris
* Xun
* Mal
* Faer
* Nath

Then add a second piece:

* ara
* thra
* zyn
* rae
* vir
* daer
* zeth
* drin
* lyn
* khe

Now fuse them.

Examples:

* **Szinara**
* **Ilzeth**
* **Vhaerdrin**
* **Quenrae**
* **Malvir**
* **Xundrin**
* **Faerlyn**
* **Nathkhe**

You can also give the name a hidden meaning if you want more depth.

For example:

* **Szinara** could mean "venom dancer."
* **Malvir** could mean "dark oath."
* **Xundrin** could mean "silent blade."
* **Faerlyn** could mean "spell-thread."

The player may never know the translation, and that is fine. Hidden meanings are like bones under the floorboards. They give the house shape even when no one sees them.

## Male and Female Drow Name Patterns

Drow society, especially in Lolthite cities like Menzoberranzan, is [matriarchal](https://forgottenrealms.fandom.com/wiki/Drow). Female drow hold the highest religious and political power. Male drow can become deadly warriors, brilliant wizards, or useful schemers, but they are usually operating under a ceiling built by Lolth's priestesses.

You can reflect that in the names.

### Female drow names

Female drow names often sound longer, more ornate, and more ceremonial.

They may have three or four syllables, with elegant vowels and sharp internal sounds.

Examples:

* Quenthel
* Triel
* Ilvara
* Szinara
* Zesstra
* Malice
* Xullrae

A powerful priestess should have a name that takes up space. Her name should enter the chamber before she does.

### Male drow names

Male drow names often sound shorter, harder, and more clipped.

They may feel like tools, commands, or thrown blades.

Examples:

* Drizzt
* Ryld
* Gromph
* Zak
* Vorn
* Malag
* Pharn
* Jhael

A male weapon master might have a name that lands in one blow.

A priestess might be **Szinara Mael'drath**.

Her brother might be **Vorn Mael'drath**.

Same House. Different weight. You can hear the hierarchy before anyone speaks.

## How to Create a Drow House Name

The House name is the most important part of a noble drow identity.

A given name tells people who the character is.

A House name tells people who might retaliate if they are killed.

Drow House names usually come in a few recognizable shapes ([the ranked roster of canonical Houses shows the patterns](https://forgottenrealms.fandom.com/wiki/List_of_drow_houses)).

### 1. Apostrophe House names

These are classic and instantly readable as drow.

Examples:

* Do'Urden
* Hunzrin
* Mael'dreth
* Zau'viir
* Xorlarrin

To make your own, combine two strong syllables and separate them with one apostrophe.

Examples:

* **Mael'dreth**
* **Zar'vorn**
* **Il'thrae**
* **Vesz'ryn**
* **Druu'zel**

The apostrophe should feel like a scar in the name.

Use one.

Only one.

A name like **Mael'dreth** feels ancient. A name like **Ma'el'd're'th** looks like it was attacked by punctuation.

### 2. Single-word House names

Some drow Houses use one heavy, noble-sounding word.

Examples:

* Baenre
* Oblodra
* Mizzrym

To create one, use broad vowels and dense consonants.

Examples:

* **Vaerune**
* **Zolstra**
* **Draevin**
* **Orlyth**
* **Velkyn**

These names feel old, established, and dangerous without needing ornament.

### 3. Two-word House names

Older or grander Houses may use two-part names.

Examples:

* Faen Tlabbar
* Barrison Del'Armgo

These feel formal, almost aristocratic.

Examples:

* **Vael Tormyr**
* **Sorn Del'Zauvir**
* **Ilrae Duskryn**
* **Draen Tlabros**
* **Zethraen Morcane**

Use these when you want the House to feel like it has history, estates, grudges, and at least three relatives plotting against each other at dinner.

## Drow Titles and Epithets

Drow do not hand out cozy nicknames.

They use titles like banners, chains, and warning signs.

A title should tell the table exactly how much danger just walked into the room.

Common drow titles include:

* **Matron Mother**
* **High Priestess of Lolth**
* **Weapon Master**
* **House Wizard**
* **Archmage**
* **First Daughter**
* **Secondboy**
* **Patron**
* **Yathrin**
* **Yathtallar**

Examples:

* **Matron Mother Szinara Mael'dreth**
* **Weapon Master Vorn Mael'dreth**
* **High Priestess Zesstra Zau'viir**
* **Archmage Pharn Velkyn**

Use titles carefully. A title should feel earned, not sprinkled on top like decoration.

A drow commoner calling himself "Weapon Master" without the skill to defend it would not be mysterious. He would be dead by morning.

## Naming Drow by Faction or Faith

Not every drow serves Lolth.

That matters.

A Lolthite priestess, an Eilistraeean dancer, and a Vhaeraunite spy may all be drow, but their names should not feel identical. Their beliefs change the music.

### Lolthite drow names

These are the classic Underdark names: sharp, venomous, political, and proud.

Use:

* More z, s, ss, and zz sounds
* Harder endings
* Apostrophe House names
* Formal titles

Examples:

* **Zesstra Mael'dreth**
* **Sszindra Zau'viir**
* **Vornak Druu'zel**
* **Quilrae Xorlarrin**

These names should feel like they were spoken in a temple where the walls are watching.

### Eilistraeean drow names

Followers of [Eilistraee](https://forgottenrealms.fandom.com/wiki/Drow), the Dark Maiden, often represent hope, moonlight, music, and return to the surface. Their names can still sound drow, but they should soften.

Use:

* More vowels
* Fewer doubled consonants
* Lighter endings
* Less emphasis on House identity

Examples:

* **Lirael Vaen**
* **Ilrae Moonwhisper**
* **Faeril Duskborne**
* **Aelthra Silversong**

These names should feel like a blade set down beside a campfire.

Still drow. Still old. But no longer hungry for the throat.

### Vhaeraunite drow names

Followers of Vhaeraun, the masked god of thieves, shadow, and surface ambition, sit somewhere between Lolth and Eilistraee.

Their names can be lean, secretive, and edged.

Use:

* Shorter names
* Smooth but shadowy sounds
* Less ceremonial weight
* More rogue-like rhythm

Examples:

* **Velkyn Drae**
* **Jhael Vorn**
* **Sorn Zauvir**
* **Malag Veszryn**

These names should sound like someone who knows the back door to every temple.

## Drow Name Examples

Here are some ready-to-use drow names, grouped by character type.

### Noble female drow names

* Szinara Mael'dreth
* Zesstra Zau'viir
* Quenlyth Baelvryn
* Ilvara Druu'zel
* Xullrae Velkyn
* Triel Zolstra
* Malithra Xorlarrin
* Vhaelyra Orlyth

### Male drow warrior names

* Vorn Mael'dreth
* Ryld Zau'viir
* Drak Velkyn
* Zakren Druu'zel
* Malag Orlyth
* Jhael Veszryn
* Pharn Xorlarrin
* Korvyn Baelvryn

### Drow wizard names

* Gromph Baelvryn
* Pharaun Velkyn
* Malzeth Druu'zel
* Xundrin Orlyth
* Zhaunil Mael'dreth
* Faerdrin Zau'viir
* Ilmryn Veszryn
* Quarthen Xorlarrin

### Drow rogue or assassin names

* Velkyn Drae
* Sorn Zauvir
* Jhael Noquar
* Xun Vesz
* Malvir Duskryn
* Zaelith Morcane
* Veszryn Khael
* Drisryn Tormyr

### Exiled drow names

* Ilrae Do'Vesz
* Faeril No-House
* Vorn Ashcloak
* Lirael Duskborne
* Jhael the Unnamed
* Szinara of the Broken Web
* Malvir Without Kin
* Xundrin Farstrider

Exiled names are especially useful for storytelling. A drow without a House is not simply independent. They are exposed.

Among the drow, being Houseless is like walking into a knife fight without armor and announcing that no one will avenge you.

## Drow Naming Dos and Don'ts

### Do combine beauty and menace

A drow name should not sound purely ugly. The contrast is the point.

Good:

* Szinara Mael'dreth
* Ilvara Zau'viir
* Pharn Velkyn

These names have elegance, but the edges are still sharp.

### Don't copy famous canon names

Avoid using names like:

* Drizzt
* Jarlaxle
* Gromph
* Quenthel
* Zaknafein

Borrow the recipe, not the finished meal.

Your table will recognize the famous names immediately, and the character will feel like an imitation instead of a creation.

### Do make the House name matter

A drow House name should feel heavier than the given name.

Good:

* Szinara Mael'dreth
* Vorn Xorlarrin
* Ilvara Druu'zel

The House name should sound like property, enemies, old crimes, and locked doors.

### Don't overuse apostrophes

One apostrophe can make a name feel ancient.

Three makes it look like the name fell down the stairs.

Good:

* Mael'dreth
* Zau'viir
* Il'thrae

Too much:

* Ma'el'dra'th
* Za'u'vi'ir
* Xo'rla'rri'n

### Do match the name to the character's rank

A Matron Mother should not sound like a stablehand.

A disposable scout should not sound like the ruler of a thousand-year-old House.

Compare:

* **Matron Mother Zesstra Mael'dreth**
* **Vorn Mael'dreth**
* **Jhael No-House**

Each name tells you something about status before the character says a word.

### Don't make every drow sound the same

Lolthite priestesses, mercenaries, exiles, Eilistraeean singers, and Vhaeraunite spies should not all have identical naming styles.

Culture leaves fingerprints on names.

Use them.

## Famous Drow Names and What They Teach

### Drizzt Do'Urden

The most famous drow in fantasy. His name is short, strange, sharp, and unforgettable. The doubled z gives it that signature drow hiss, while Do'Urden anchors him to a noble House.

It is the perfect example of a name that sounds beautiful and dangerous at the same time.

### Jarlaxle

Flamboyant, slippery, and impossible to pin down. Jarlaxle's name is longer and more playful than many male drow names, which suits him. He is not just a soldier or wizard. He is a performance.

The name almost smiles while robbing you.

### Gromph Baenre

A blunt, heavy name for [one of the most powerful male wizards in Menzoberranzan](https://www.dndbeyond.com/posts/1028-welcome-to-menzoberranzan-the-drow-city-of).

"Gromph" lands like a stone door closing.

"Baenre" carries the weight of the First House.

### Quenthel Baenre

Longer, grander, and more ceremonial. Quenthel sounds like someone with rank, ritual, and authority.

The name does not hurry.

People wait for it.

### Zaknafein

Sharp at the front, sharp at the end, and tragic in the middle. Zaknafein is a weapon master's name: elegant enough for an elf, hard enough for a killer.

### Viconia DeVir

A name with a smoother, almost mournful quality. Viconia works especially well for an exiled or conflicted drow character because it carries less overt venom than many Lolthite names.

## A Simple Drow Name Generator Formula

Use this quick formula when you need a name fast.

### Step 1: Choose a tone

Pick one:

* Noble priestess
* Warrior
* Wizard
* Assassin
* Exile
* Eilistraeean rebel
* Vhaeraunite spy

### Step 2: Choose a given name style

For elegant and powerful:

* Szinara
* Ilvara
* Zesstra
* Quenlyth
* Vhaelyra

For short and sharp:

* Vorn
* Ryld
* Jhael
* Drak
* Pharn

For mysterious or magical:

* Xundrin
* Faerdrin
* Malzeth
* Zhaunil
* Ilmryn

### Step 3: Choose a House name

Classic noble Houses:

* Mael'dreth
* Zau'viir
* Druu'zel
* Xorlarrin
* Baelvryn
* Velkyn
* Orlyth
* Veszryn

### Step 4: Add a title only if earned

Examples:

* Matron Mother Szinara Mael'dreth
* Weapon Master Vorn Zau'viir
* Archmage Xundrin Velkyn
* High Priestess Zesstra Druu'zel

If the title does not change how people react to the character, leave it off.

## Where to Read More

A few good places to go deeper, and what each is for.

- **R.A. Salvatore's Dark Elf novels** (start with *Homeland*) — the bestselling books that made Drizzt famous, and the truest ear for how drow names sound in motion. Fiction rather than a rulebook, but no better feel for the register.
- **The [Forgotten Realms Wiki entry on the drow](https://forgottenrealms.fandom.com/wiki/Drow)**, a deep fan-maintained reference, for drow biology, faith, and the break from the surface elves. The place to chase a specific detail.
- **[D&D Beyond's tour of Menzoberranzan](https://www.dndbeyond.com/posts/1028-welcome-to-menzoberranzan-the-drow-city-of)** — an official Wizards of the Coast overview of the city, its academies, and its big names. Canon you can trust.
- **The [ranked list of drow Houses](https://forgottenrealms.fandom.com/wiki/List_of_drow_houses)**, a fan compilation pulled from decades of TSR and WotC products, for the clearest look at how House names are actually built.

## Final Thoughts: What Makes a Drow Name Work?

A great drow name should feel like a contradiction.

It should be graceful, but not gentle.

Ancient, but not dusty.

Beautiful, but never safe.

The best drow names sound like elf music played deep underground, where the instruments are silver, the candles are blue, and everyone in the room is pretending not to notice the assassin on the balcony.

When in doubt, remember the rule:

**The given name should intrigue. The House name should threaten. The title should end the conversation.**

Build those three pieces well, and your drow name will not just sound right.

It will arrive with a shadow.

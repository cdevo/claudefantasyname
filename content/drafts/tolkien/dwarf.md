---
slug: dwarf
category_slug: tolkien
name: Dwarf
display_name: Tolkien Dwarf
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
  Confidence: HIGH. Strong canonical grounding (Appendix A/F, Tolkien Gateway, Wikipedia Dvergatal coverage) plus a careful fan source (Dwarrow Scholar). The central mechanic (public outer name vs secret Khuzdul inner name) means we deliberately generate ONLY outer names and epithets, never 'true' names. PROSE rewritten 2026-06-15 to the DM-voice flexible-section format (matches content/exemplars/drow.md), with name banks and a generator formula; canon used freely for teaching per operator decision; light inline citations retained. Component generation hit heavy near-duplicate friction in the female pool because the approved phonological space (-is/-dis/-run with hard Norse onsets) is narrow; the live pool is healthy (~75/75/75/25). Suggested follow-up entities listed in relationships, priority on tolkien-longbeards-durins-folk and tolkien-petty-dwarves. Keep epithets to axe/hammer/pick/stone/forge themes (dwarves are not spear-users).
last_reviewed_by: agent
last_reviewed_at: 2026-06-11T23:36:32.876Z

generation_rules: |
  Generate the PUBLIC OUTER NAME, the layer humans and elves would hear. These read as hard-consonant Old Norse: alliterative, blunt, one or two syllables, ending in -in, -ur, -or, -ain, -li, -ór, -ar, or a bare consonant cluster. Favor heavy onsets (Thr-, Dr-, Gr-, Bj-, Kr-) and a single long accented vowel marked with an acute (á, ó, í, ú) on roughly a third of names. Examples in the canon include forms like Durin, Thorin, Dwalin, Glóin, Bombur, Nori, Dáin, Náin. Never reproduce a canonical name verbatim; shift consonants or vowels to make a fresh form (e.g. invent something like 'Brunin' or 'Thrávi', not a copied entry). Male and female outer names share the same phonetic shape; female forms tend slightly shorter and may end in -is, -a, or -ún (the lone canonical female name is Dís). EPITHETS are public descriptive bynames, earned in battle, craft, or fate. Render them two ways: (1) Common-tongue compounds translated for outsiders, like Oakenshield, Ironfoot, Stonehelm, built from a material/element + body-part or object; (2) rare guttural Khuzdul-style forms with circumflex vowels (â, ê, î, û) and roots of three consonants. PATRONYMIC: when lineage is requested, prepend 'son of' or 'daughter of' plus a generated outer name; multiple generations may chain ('X son of Y son of Z'). The true INNER NAME in Khuzdul is secret and must never be generated as a public label. Keep apostrophes essentially absent (Khuzdul uses circumflexes, not glottal marks). Pronunciation should sound stone-blunt; meanings should evoke stone, forge, deep places, stubbornness, gold, and ancestry.
---

A dwarf name should feel carved, not written.

Say one aloud and it lands like a hammer on an anvil. Short. Hard. Two syllables of granite with no soft edges to grab. There is no music in it, and that is the point. A dwarf name is built to survive being shouted across a battlefield and chiseled into stone.

But here is the strange part.

The name you just said is not the dwarf's real name. It never is.

Every dwarf in Tolkien's world carries two names. The one outsiders hear, carved on the tomb and roared in battle, is a public stand-in. The true name, given in the secret tongue of Khuzdul, stays locked away and is revealed to no one of another race. Thorin, Balin, Durin: all masks.

That single fact is the best naming tool you will ever get. When you name a dwarf, you are not naming their soul. You are forging the iron face they show the world.

Let's get to work.

## The Secret Every Dwarf Name Hides

Most fantasy peoples wear their names openly. Dwarves do not.

A dwarf is given a true name at birth in [Khuzdul, the dwarven tongue made by the god Aulë](https://tolkiengateway.net/wiki/Dwarves). That name is sacred and private. No elf, no man, no hobbit ever hears it. Dwarves guarded the secret so fiercely that, in the appendices to *The Lord of the Rings* where Tolkien set down the rules of his invented languages, [he notes they would not even carve it on their own tombstones](https://valarguild.org/tolkien/encyc/articles/d/dwarves/dwarfnames.htm).

So they keep a second name for everyone else.

This outer name is the Old Norse-sounding one you recognize. It is real, it is public, and it is the only name you will ever generate. The true name stays where it belongs, which is nowhere you can reach.

For naming a character, this is a gift. Your dwarf can have a blunt public name AND a hidden true one you never have to invent. Just mention that the real name exists and that nobody gets to hear it. That restraint is more authentically dwarven than any clever name you could pick.

## The Lore Behind Dwarf Names

Tolkien built his dwarves to feel ancient, and he did it by borrowing from people who really were.

The medievalist Charles Moseley called them "Old Norse" in their names, their feuds, and their long memory for a wrong. That was no accident. Most of the famous dwarf names come straight from a single medieval poem, the [Dvergatal, the "roll of the dwarves" in the Norse Völuspá](https://en.wikipedia.org/wiki/Dwarves_in_Middle-earth). When you read Durin, Thráin, and Thrór, you are reading names an Icelandic poet wrote down centuries before Middle-earth existed.

The dwarves were made by Aulë, the smith among the gods, who gave them their hidden language along with their love of stone and craft. They guarded Khuzdul so closely that they taught it to their children as a formal, learned tongue, almost like a school subject. Because of that, it barely changed across thousands of years while other languages drifted.

The grandest line is Durin's Folk, the Longbeards, whose kings trace back to Durin the Deathless. Their story runs through Khazad-dûm, the great mansion later called Moria, where ages later Balin's doomed colony ended with his body in a stone tomb. The runes there name him Balin son of Fundin. Both outer names. Even in death, a dwarf keeps his true name to himself.

## The Basic Dwarf Naming Formula

A full dwarf introduction stacks in a clear order:

**Outer Name + Epithet + Patronymic**

The model to copy is the most famous dwarf in fantasy:

**Thorin Oakenshield, son of Thráin**

"Thorin" is the public outer name. "Oakenshield" is the epithet he earned. "Son of Thráin" is the patronymic, his claim to the line of kings.

You will not always use all three. A common dwarf might just be Borin. A warrior might be Borin Ironbrow. A king reciting his pedigree might be Borin Ironbrow, son of Dráin, son of Thrór. Build the outer name first; everything else hangs off it.

Think of the layers this way. The outer name is the dwarf. The epithet is what they did. The patronymic is who they answer to.

## What Dwarf Names Should Sound Like

A dwarf name should sound like it was quarried.

Hard consonants, short vowels, and weight. If the name glides or lilts, it has wandered into elf country and needs to start over. Reach for three kinds of sound.

### Heavy onsets

Start the name with a consonant cluster that takes effort to say:

**Thr-, Dr-, Gr-, Br-, Kr-, Bj-**

These give the name a running start of pure stone. Think Thráin, Dwalin, Grór.

### Blunt endings

Close the name on something that stops hard:

**-in, -ur, -or, -ain, -li, -ar**

No trailing vowels drifting off into air. The name should end like a door shutting. Bombur. Nori. Dáin.

### One heavy vowel

On roughly a third of names, drop in a single long accented vowel to add weight:

**á, ó, í, ú**

Glóin and Dáin carry their whole gravity in that one stressed mark. Use it once, never twice.

Put those together and a fresh dwarf name almost builds itself. A surface elf name floats. A dwarf name lands.

## How to Build a Dwarf Outer Name

The fastest method is to fuse a heavy front piece to a blunt ending.

Start with a front piece:

* Thr
* Bal
* Dur
* Gró
* Bj
* Frar
* Kaz
* Dwa
* Hjal
* Vond

Then add an ending:

* in
* ur
* ain
* li
* dur
* nik
* gar
* vi
* rok
* din

Now slam them together.

Examples:

* **Thrain** → Thr + ain
* **Balur** → Bal + ur
* **Gródur** → Gró + dur
* **Frargar** → Frar + gar
* **Kazrok** → Kaz + rok
* **Hjaldin** → Hjal + din
* **Vondnik** → Vond + nik
* **Dwavi** → Dwa + vi

Say each one out loud. If it sounds like it could be barked across a forge, you have it. If it sounds like a name an elf would sing, sand off the soft parts and try again.

One rule above all: **no apostrophes.** Dwarf outer names have none. The circumflex-vowel Khuzdul look, like Azaghâl, is for the occasional epithet, not the given name.

## Male and Female Dwarf Names

Tolkien left dwarf-women almost entirely off the page. Only one is named in all his published work: **Dís**, sister of Thorin. The fan-run [Tolkien Gateway wiki](https://tolkiengateway.net/wiki/Dwarf-women) points out she is recorded only because her sons Fíli and Kíli died young and gallantly.

That scarcity is freeing, not limiting.

### Male dwarf names

The standard pattern. Heavy onset, blunt ending, one or two syllables.

Examples:

* Borin
* Thraldur
* Grumni
* Dalgor
* Kraddin
* Hjaltek
* Skulbar

### Female dwarf names

Same hard Norse phonology, often a touch shorter, frequently ending in **-ís, -dís, -rún, or -unn**.

Examples:

* Dísa
* Hreldís
* Skaldrún
* Thravís
* Gildrun
* Bromís

A dwarf-woman often traveled abroad passing as male anyway, dressed and voiced alike. So do not feel boxed into soft sounds. A female dwarf name should ring like stone too. The only real difference is the ending.

## Epithets: The Names Dwarves Earn

A dwarf does not collect a flattering nickname. A dwarf earns a hard, true one.

The epithet is the single public byname a dwarf is given for a deed, a craft, or something everyone can plainly see. It sticks because it is accurate. **Thorin Oakenshield** got his name from the oak branch he raised as a shield in battle. **Dáin Ironfoot** got his from exactly what it sounds like.

Build yours from dwarf life: stone, forge, mining, battle, beards, gold, and grudges.

Good invented examples:

* Stonebeard
* Grudgebearer
* Goldhand
* Anvilborn
* Deepdelver
* Mattockstroke
* Ironheart

There is also a rarer, harsher style that hints at Khuzdul itself, like the First Age warrior **Azaghâl**, all circumflex vowels and three-consonant roots. Use that flavor sparingly, for a dwarf who feels especially old or grim.

Two things to avoid. Skip grand, doom-laden titles, which read as villain branding rather than dwarven honor. And never name a dwarf for a weapon they would scorn. A dwarf is Mattockstroke or Hammerfast, never anything built around a spear or a horse. Their pride is the axe, the pick, and the worked stone.

## Patronymics and the Line of Kings

Lineage is where a dwarf's pride lives, and it shows up the moment they introduce themselves formally.

The form is a chain: **"Thorin son of Thráin son of Thrór."** Each link is another rung on the ladder back to a king, and a dwarf of noble blood will recite the whole thing without a flicker of embarrassment.

A few things to keep straight:

* **The chain uses outer names only.** The true Khuzdul names never enter a public genealogy.
* **There is no inherited surname** in the human sense. A dwarf belongs to a house and a king's line, and the patronymic carries that weight instead.
* **The real Khuzdul mark of "son of" is the suffix -ul.** The familiar -in ending on Durin is not a patronymic; it is just part of the borrowed Norse name. The Dwarrow Scholar, a fan site that reconstructs dwarvish in painstaking detail, [lays this distinction out well](https://thedwarrowscholar.com/2012/04/27/namingconventions/).
* **Women joined their husband's family** rather than keeping their own line, which is part of why they vanish from the recorded genealogies.

When you want depth, stack two or three generations and let the recitation do the work. It costs nothing and sounds exactly right.

## Dwarf Names by House

Dwarves split into seven houses, founded by the Seven Fathers Aulë made. Most names suit any of them, but the flavor shifts, and a little care makes a character feel placed.

### Longbeards (Durin's Folk)

The line you know best, kings of Khazad-dûm and later Erebor. Their roster is the most Dvergatal-heavy: Durin, Thráin, Thorin, Balin. If you want a name that reads as unmistakably "Tolkien dwarf," lean here.

### Firebeards and Broadbeams

The Blue Mountains smiths of Nogrod and Belegost, greatest stoneworkers of the First Age. Telchar, who forged Narsil, came from this side. Names with a forge or metal feel sit naturally with them.

### The Eastern Houses

Ironfists, Stiffbeards, Blacklocks, and Stonefoots. Tolkien barely described them, which makes them the most open ground for a homebrew character. You can shift their sound texture slightly without contradicting any canon.

### The Petty-dwarves

A separate, tragic case. An exiled, dwindling people whose last members were Mím and his sons. Their names should feel older and stranger than the mainstream houses, a useful note if you want an outsider dwarf who unsettles the others.

## Dwarf Name Examples

Ready-to-use names, grouped by the kind of dwarf you need.

### Male warrior names

* Borin Ironbrow
* Thraldur Grudgebearer
* Dalgor Stonehelm
* Kraddin Axefast
* Grumni Deepdelver
* Hjaltek Anvilborn
* Vondak Hammerfast
* Skulbar Oathkeeper

### Female dwarf names

* Dísa Goldweaver
* Hreldís Stonebraid
* Skaldrún Emberhand
* Thravís Ironheart
* Gildrun Deepvein
* Bromís Grudgekeeper

### King and noble names

* Thrór son of Náric
* Dáivi Ironcrown
* Brunin son of Frór son of Dwálin
* Grór Stonecrown
* Náric the Unbowed

### Smith and craftsman names

* Telmar Goldhand
* Norvi Anvilborn
* Kazrok Forgewright
* Bjaldur Brightdelver
* Frargar Stonebeard

### Petty-dwarf and outcast names

* Mírok the Dwindled
* Skulnar No-House
* Hregli Lastdelver
* Vondnik the Forgotten

## Dwarf Naming Dos and Don'ts

### Do keep it short and hard

One or two syllables, heavy consonants. Thorin and Dáin land. A four-syllable flowing name does not.

### Don't use apostrophes

Dwarf outer names have none. Save the circumflex-vowel Khuzdul look (Azaghâl) for a rare epithet, never a given name.

### Do treat the true name as unwritten

Your character has a secret Khuzdul inner name. Reference that it exists. Never reveal it. That restraint is the most dwarven choice you can make.

### Don't reach for elf sounds

If the name glides, lilts, or trails off into air, it has wandered into the wrong tradition. Compare the flowing **Legolas** to the blunt **Glóin**. You want the second one.

### Do earn the epithet

Oakenshield came from a real moment with an oak branch. Tie Stonebeard or Grudgebearer to something your character actually did or visibly is.

### Don't copy the canon names

Thorin, Balin, Gimli, and Durin are taken. Borrow the recipe, not the finished dish. Shift a consonant or a vowel and make a fresh one: Thráin becomes Brunin, Dáin becomes Náic.

### Do recite the line

For formal weight, chain the patronymic: "Nori son of Gróin." It costs nothing and sounds exactly right.

## Famous Dwarf Names and What They Teach

### Durin the Deathless

The eldest of the Seven Fathers and founder of Khazad-dûm. His name was reborn down the ages through a whole line of kings all called Durin, which tells you how much a dwarf name can carry: not just a person, but a promise.

### Thorin Oakenshield

The leader of the company in *The Hobbit*, and the cleanest model for the full stack. Outer name, earned epithet, royal line, all in three words.

### Balin son of Fundin

The friendly old dwarf of *The Hobbit* who later dies trying to retake Moria. His tomb gives us the famous lesson: even carved in stone for eternity, a dwarf shows only his outer name.

### Dáin Ironfoot

The warrior-king of the Iron Hills, whose epithet is pure dwarvish. It names a body part and a quality, and it sounds like a man you do not want to meet in a tunnel.

### Dís

The only named dwarf-woman in all of Tolkien's writings. Her short, hard name proves female dwarf names follow the same stone-blunt rules as the men's.

### Telchar

The legendary First Age smith of Nogrod who forged Narsil and the knife Angrist. A craftsman's name, remembered for what his hands made rather than what his axe broke.

## A Simple Dwarf Name Generator Formula

When you need a name fast, run these four steps.

### Step 1: Choose the role

* King or noble
* Warrior
* Smith or craftsman
* Common dwarf
* Petty-dwarf outcast

### Step 2: Build the outer name

Pick a heavy front piece and a blunt ending and fuse them:

* Thr / Bal / Dur / Gró / Kaz / Hjal
* + in / ur / ain / dur / rok / din

For a noble, add one accented vowel: Thrór, Dáin, Glóin.

### Step 3: Earn an epithet (optional)

Material or element + body part or deed:

* Iron + foot, Stone + beard, Gold + hand, Grudge + bearer, Deep + delver

### Step 4: Recite the line (optional)

Add "son of" or "daughter of" plus another outer name. Chain two or three for a king:

* Borin Ironbrow, son of Dráin, son of Thrór

If the finished name sounds like it could be hammered into a gate, you are done.

## Where to Read More

If you want to go deeper, start here.

- **The appendices to *The Lord of the Rings*** — Appendix A ("Durin's Folk") and Appendix F (on Middle-earth's languages). This is where Tolkien himself lays out the outer-name custom and the secrecy of the true names. Primary source, and short.
- **The *Völuspá* and its Dvergatal.** The medieval Norse poem whose "roll of the dwarves" Tolkien mined for names. Read the dwarf-roll and you will recognize half the company from *The Hobbit*.
- **The fan-run [Tolkien Gateway wiki](https://tolkiengateway.net/wiki/Khuzdul)**, especially its articles on the Dwarves and on Khuzdul. Well-sourced, and good for chasing a detail back to its canonical citation.
- **The [Dwarrow Scholar](https://thedwarrowscholar.com/2012/04/27/namingconventions/)**, a fan site that reconstructs dwarvish in depth. Useful on the four-name model and the -ul suffix, as long as you treat its neo-Khuzdul as enthusiast work rather than canon.

## Final Thoughts: What Makes a Dwarf Name Work?

A great dwarf name should feel like it was made, not chosen.

It should be hard, but not ugly.

Old, but never tired.

Plain on the surface, with something deeper kept out of sight.

The best dwarf names sound like a word struck from stone in a hall lit by forge-fire, where the speaker means every syllable and keeps the truest one to himself.

When in doubt, remember the rule:

**The outer name is the iron face. The epithet is the deed. The true name is never yours to give.**

Build the face well, and the dwarf will sound like he was already old when the mountains were young.

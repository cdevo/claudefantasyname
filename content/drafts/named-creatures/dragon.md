---
slug: dragon
category_slug: named-creatures
name: Dragon
display_name: Dragon
display_order: 0

generation_mode: invented
naming_pattern: "{given} {epithet?}"
supports_gender: false
gender_options: []
supports_lineage: false
lineage_label: null
supports_epithet: true
epithet_label: Byname / Earned Title
length_options: ["short","medium","long"]

meta_title: "Dragon Name Generator: True Names & Earned Titles"
meta_description: Generate dragon names that sound a thousand years old. Build a true name plus an earned byname across D&D, Tolkien, and Valyrian traditions, with pronunciations and meanings.
keyword_target: dragon name generator

sources:
  - id: src_001
    url: https://forgottenrealms.fandom.com/wiki/List_of_dragons
    title: "List of dragons | Forgotten Realms Wiki"
    source_type: wiki_fandom
    used_inline: true
    snippet: "Catalogs true dragons of Faerun with multi-syllable Draconic personal names sourced to TSR and Wizards of the Coast products."
  - id: src_002
    url: https://forgottenrealms.fandom.com/wiki/Draconic_language
    title: "Draconic language | Forgotten Realms Wiki"
    source_type: wiki_fandom
    used_inline: true
    snippet: "Describes Draconic phonology, its hard consonants and sibilants, and how dragon names derive from the in-world tongue."
  - id: src_003
    url: https://en.wikipedia.org/wiki/Dragons_in_Middle-earth
    title: "Dragons in Middle-earth | Wikipedia"
    source_type: wikipedia
    used_inline: true
    snippet: "Covers Tolkien's named dragons and the Old English and invented-language roots behind their names."
  - id: src_004
    url: https://lorenamer.com/blog/dragon-names-fantasy-traditions/
    title: "Dragon Naming Traditions Across Fantasy Literature | LoreNamer"
    source_type: other
    used_inline: true
    snippet: "Compares Tolkien, Martin, D&D and Eastern dragon naming registers, including etymological versus kenning byname approaches."
  - id: src_005
    url: https://travelogue.fandom.com/wiki/Dragons_of_Faerun
    title: "Dragons of Faerun | The Travelogue Wiki"
    source_type: wiki_fandom
    used_inline: false
    snippet: "Profiles individual Faerunian dragons such as the red wyrm Klauth and the blue Iymrith, including their earned titles."
  - id: src_006
    url: https://en.wikipedia.org/wiki/Dragons_in_Middle-earth
    title: "Tolkien Gateway: Dragons"
    source_type: wiki_fandom
    used_inline: false
    snippet: "Notes Smaug's name derives from a Germanic root meaning to squeeze, fitting his hoarding nature."
  - id: src_007
    url: https://fictionhorizon.com/game-of-thrones-dragon-names/
    title: "All 34 Game of Thrones Dragon Names (History & Meaning)"
    source_type: other
    used_inline: true
    snippet: "Lists Valyrian dragon names and notes many honor a Targaryen ancestor, contrasting with rough Common Tongue names of wild dragons."
  - id: src_008
    url: https://www.nerdsandscoundrels.com/dragon-names/
    title: "Dragon Names Guide | Nerds & Scoundrels"
    source_type: other
    used_inline: false
    snippet: "Practical 5E guide to building dragon names from Draconic-sounding syllables plus descriptive titles."

component_summary:
  given:
    approved: 0
    pending: 75
    rejected: 0
    samples: [Vossagrimoth, Khadrylex, Tharguzandimar, Selpharix, Draum]
  epithet:
    approved: 0
    pending: 75
    rejected: 0
    samples: [the Ashen Wyrm, Hollowmaw, Doom of the Glittering Vault, the Cinderqueen, Bonegrinder]

relationships:
  - to_entity_slug_proposed: chromatic-dragon
    relationship: variant_of
    notes: D&D's cruel reds, blues, blacks, greens, and whites; long harsh Draconic names paired with menacing titles.
    status: proposed
  - to_entity_slug_proposed: metallic-dragon
    relationship: variant_of
    notes: Golds, silvers, bronzes; same Draconic phonetics as chromatics but nobler earned titles.
    status: proposed
  - to_entity_slug_proposed: gem-dragon
    relationship: variant_of
    notes: Amethyst, sapphire, topaz and kin; sharper crystalline/psionic sound palette.
    status: proposed
  - to_entity_slug_proposed: tolkien-western-dragon
    relationship: variant_of
    notes: Short, grim, etymological names in the Smaug/Glaurung mold.
    status: proposed
  - to_entity_slug_proposed: valyrian-dragon
    relationship: variant_of
    notes: Game of Thrones register; aristocratic vh/rh/ks clusters honoring lineage.
    status: proposed
  - to_entity_slug_proposed: eastern-lung-dragon
    relationship: variant_of
    notes: Named in Chinese/Japanese/Korean phonology; must stay separate from Western palettes.
    status: proposed
  - to_entity_slug_proposed: dragonborn
    relationship: related_to
    notes: Descended from dragons but use a clan-based human-style naming system with surnames; distinct entity.
    status: proposed
  - to_entity_slug_proposed: tiamat
    relationship: same_universe
    notes: Named D&D dragon deity that anchors the chromatic tradition.
    status: proposed
  - to_entity_slug_proposed: bahamut
    relationship: same_universe
    notes: Named D&D dragon deity that anchors the metallic tradition.
    status: proposed

publish_status: review
editor_notes: |
  Confidence: high. Strong canonical coverage across D&D/Forgotten Realms, Tolkien, and Valyrian sources plus the Anglo-Saxon kenning grounding. PROSE rewritten 2026-06-15 to the DM-voice flexible-section format (matches content/exemplars/drow.md): name banks, generator formula, registers-as-sound-worlds; canon used freely for teaching per operator decision; light inline citations retained. No gender or lineage sections (true dragons have no surname/clan system — that belongs to the separate Dragonborn entity — and true names are not reliably gendered). Component pools healthy at 75 given / 75 epithet. Suggested follow-up entities: the six variant_of dragon types above are the highest-value builds, especially Valyrian Dragon and Chromatic Dragon, which have the deepest distinct sound-worlds. Dragonborn is a strong separate entity. Tiamat and Bahamut could become named-character pages rather than generators.
last_reviewed_by: agent
last_reviewed_at: 2026-06-11T23:51:23.544Z

generation_rules: |
  Build a dragon name in two parts: a long sonorous personal (true) name, plus an optional descriptive byname or earned title.
  
  PERSONAL NAME (given): The core component. Favor hard consonants (k, g, d, th), sibilants (s, z, x), and rolling multi-syllable structures that feel ancient and untranslatable. Default to the LONG bucket; ancient wyrms carry the grandest names. Common endings: -or, -ax, -is, -anth, -yt, -ix, and sibilant clusters. Short personal names (1-2 syllables) suit Tolkien-Western or Valyrian registers and should read as etymologically tight rather than ornate (compact and blunt, like a word that means 'to crush'). At most one apostrophe, used mid-name to break a consonant run, never decoratively. Each generated name must carry an invented pronunciation (e.g. 'klaw-RAS-ti-mor') and an evocative meaning phrase. Representative canonical feel only, do not reuse: Klauth, Iymrith, Thauglorimorgorus, Arauthator, Smaug, Glaurung, Balerion, Caraxes.
  
  BYNAME / TITLE (epithet): Optional and central to the D&D register, which follows the Anglo-Saxon kenning tradition. Two flavors: a 'the X' title (the Black Wyrm, the Skull Mountain) or a compound nickname (Gnawbone, Doombringer). Color, hoard, terrain, or a single feared deed should drive it. Keep titles to one to three words. Representative canonical feel only: Old Gnawbone, the Black Dread, Doom of the Desert, Doombringer, Sheepstealer, Grey Ghost, the Cannibal, the Black Wyrm.
  
  No surname or clan component exists for true dragons (that belongs to Dragonborn). Do not gender the personal names. Pair a long ornate given with a punchy short epithet for the strongest results.
---

A dragon's name is a weapon, and everyone at the table knows it.

Say it aloud and it should land like something that predates human speech. Long. Rolling. Full of hard stops and hissing clusters that resist translation. A name no frightened villager could pronounce, let alone command.

Then comes the second name, the one the villagers do invent. The byname. The title earned through one terrible deed, soaked in fire and blood and a hoard the size of a kingdom.

A dragon needs both.

The trick is not making something that sounds "fantasy." The trick is making a name that sounds like it has been feared for a thousand years, and a title that tells you exactly why.

Let's open the hoard.

## Why a Dragon Guards Its Name

In most great dragon stories, the true name is power.

To speak a dragon's real name is to hold a sliver of mastery over it, which is why so many wyrms in fiction introduce themselves by title only. The idea runs from Ursula K. Le Guin's Earthsea straight through to the modern tabletop, and it is the single most useful instinct you have when naming one.

It means your dragon should have two names that do two different jobs.

The **true name** is the long, untranslatable personal name. The dragon hoards it like gold and rarely says it aloud. The **title** is public, fearsome, and earned, the name terrified kingdoms gave the creature after it burned their harvest.

Keep the true name secret in play, and learning it becomes a genuine prize for your table, a key worth a whole quest.

## The Lore Behind Dragon Names

Modern fantasy dragons begin with one author.

J.R.R. Tolkien gave the archetype its shape with Smaug in *The Hobbit*, then deepened it with older wyrms like Glaurung and Ancalagon the Black. His names are short and loaded with meaning. As [Wikipedia's overview of his dragons](https://en.wikipedia.org/wiki/Dragons_in_Middle-earth) notes, Smaug's name traces to a Germanic root meaning "to squeeze," which is precisely what a dragon does to a hoard and to the towns around it.

Dungeons & Dragons took the archetype somewhere stranger. Faerunian dragons carry names that run four, five, even six syllables, thick with hard stops. The [Forgotten Realms list of dragons](https://forgottenrealms.fandom.com/wiki/List_of_dragons) catalogs hundreds, from the paranoid ancient red Klauth, who fixes wands to his wings and fires them mid-dive, to the blue Iymrith, who disguised herself as a storm giant to topple a kingdom. Above them all sit Tiamat, the five-headed queen of evil dragons, and Bahamut, lord of the good.

George R.R. Martin pulled the tradition toward aristocracy. His Valyrian dragons carry names like Balerion that sound noble and dangerous at once, [often honoring a fallen ancestor or lord](https://fictionhorizon.com/game-of-thrones-dragon-names/).

Each register sounds different on purpose. A Tolkien name, a D&D name, and a Valyrian name would never be mistaken for one another. That difference is the most powerful tool in this whole guide.

## The Basic Dragon Naming Formula

Most dragon names follow a simple two-part shape:

**True Name + Earned Title**

Two famous examples show the range:

* **Balerion the Black Dread** — aristocratic Valyrian true name, then a title of pure terror.
* **Old Gnawbone** — barely a true name at all, just a blunt kenning the locals coined.

Build the true name first. It carries the age and the menace. Then add a title only if your dragon has done something worth a reputation. A young drake might go by a true name alone. An ancient wyrm has collected a dozen titles over the centuries.

The true name is what the dragon is. The title is what the world learned to call it after the burning stopped.

## What Dragon Names Should Sound Like

A dragon's true name should sound like a language no human mouth was built for.

Reach for three things.

### Hard consonants

Draconic-style names favor stone and teeth:

**k, g, d, th**

These give a name granite. Compare the soft music of an elf name to the blunt threat of Klauth.

### Sibilants

Thread in the hiss of something scaled:

**s, z, x**

Selpharix and Iymrith carry that serpentine edge, the sound of a creature exhaling smoke before it speaks.

### Length that scales with age

This is the dial that matters most. **Match length to age.** A short, blunt name suits a young drake or the tight Tolkien register. The longest, most rolling six-syllable names belong to the oldest wyrms. A name like Tharguzandimar signals a creature that was already ancient when the kingdoms were young.

Use the apostrophe almost never. It belongs to a few specific Draconic names and reads as orc or demon flavor when overused. One mid-name break at most, and only to break up a hard consonant run.

A note on gender: dragon true names are not reliably male or female. Build the sound you want and assign the dragon's sex separately. Where gender shows up at all, it lives in the title, in a word like Queen or Sovereign, not the true name.

## How to Build a Dragon's True Name

For the long Draconic style, fuse three rolling pieces and let them resist translation.

Start with a heavy opening:

* Vos
* Khad
* Thar
* Sel
* Drau
* Aza
* Mor
* Klau

Add a rolling middle:

* sagri
* ryle
* guzan
* phari
* rasti
* gloro
* thandi

Close on a hard or hissing ending:

* moth
* ax
* dimar
* ix
* anth
* or
* yth

Now chain them.

Examples:

* **Vossagrimoth** → Vos + sagri + moth
* **Kharylex** → Khad + ryle + (a)x
* **Tharguzandimar** → Thar + guzan + dimar
* **Selpharix** → Sel + phari + (i)x
* **Mordoranth** → Mor + dora + nth

For a short Tolkien-style name, drop the middle and keep it tight and meaningful, like a word that means "to crush": **Draum. Khorth. Glaur.**

Half the menace is that no one knows what the name means. Smaug means "to squeeze," but a player hears only the threat.

## The Earned Title

The byname is where a dragon's reputation lives, and in D&D it does the heavy lifting.

The tradition borrows from the Anglo-Saxon kenning, the compressed two-word description that packs a whole story into a label. "Whale-road" for the sea. "Bone-house" for the body. A dragon called **Gnawbone** is being described, not labeled.

Two shapes dominate.

The **"the X" title** is built from color, terrain, or a single feared deed: *the Black Dread, the Doom of the Desert, the Ashen Wyrm.*

The **blunt compound nickname** is the kind frightened villagers coin: *Gnawbone, Sheepstealer, Bonegrinder, Hollowmaw.*

Two rules make titles land. First, **color drives the title, never the true name** — a red dragon is the Crimson or the Black, but its true name carries no "red" in it. Second, **the best titles are earned for one specific deed.** Pick the drowned fleet or the burned harvest and name the dragon for that. A specific crime makes a specific, frightening name.

## Dragon Names by Tradition

Dragons split into sound-worlds. Choosing one tells the reader exactly where your story sits, so pick a register and stay inside it.

### D&D Draconic (Chromatic and Metallic)

Long, rolling, untranslatable, ending in -or, -ax, -anth, or a sibilant cluster. **Chromatic dragons** (reds, blues, blacks) wear cruel, menacing titles; **metallic dragons** (golds, silvers, bronzes) share the exact same phonetics but carry nobler ones, the Protector rather than the Devourer. The sound is identical; the title holds the moral weight.

### Gem dragons

Amethyst, sapphire, topaz. Tilt toward the crystalline and psionic: sharper, cleaner sounds with a colder edge than the fire-breathers.

### Tolkien-Western

Short, grim, etymological. Glaurung does more with two syllables than a chromatic does with six. Build from a real-feeling root and keep it tight.

### Valyrian

Clusters of vh, rh, and ks, with endings like -ax and -ion. Aristocratic and foreign, often named to honor a lineage. Balerion and Caraxes are the model.

### Eastern lung dragons

A world apart, named in the phonology of their source culture. If your world draws on Chinese, Japanese, or Korean myth, follow that sound and never reach for a Western palette.

## Dragon Name Examples

Ready-to-use names, grouped by tradition. Pair a long true name with a punchy title for the strongest effect.

### Chromatic (cruel, ancient)

* Vossagrimoth the Ashen Wyrm
* Kharylex the Black Dread
* Selpharix Bonegrinder
* Tharguzandimar, Doom of the Glittering Vault
* Mordoranth Hollowmaw

### Metallic (noble, old)

* Aurixandor the Protector
* Thelgoranth the Dawnward
* Sylvarexis the Unburnt Watch
* Caelphirax the Goldsworn

### Gem (cold, crystalline)

* Zessarith the Pale Mind
* Zylvanyx the Sapphire Silence
* Threllaxis the Amethyst Veil

### Tolkien-Western (short, grim)

* Draum the Worm of the Deep
* Khorth Hoardbreaker
* Glaureth Smokebound

### Valyrian (aristocratic)

* Aelyrax
* Vhagorion
* Caraxeth the Blood Wyrm
* Balerith the Long Shadow

### Wild dragons (named by terrified locals)

* Old Gnawbone
* the Cinderqueen
* Sheepstealer
* the Briny Doom
* Grey Ghost

## Dragon Naming Dos and Don'ts

### Do match the title to one deed

A dragon that drowned a fishing fleet becomes the Briny Doom. A specific crime makes a specific name.

### Don't blend registers

A name like "Balerioth the Sheepstealer" mashes a Valyrian sound, a Draconic ending, and an English kenning into mud. Pick one tradition and stay in it.

### Do scale length to age

Save your six-syllable monster names for ancient wyrms. A young drake earns a shorter, rougher name and grows into its titles.

### Don't put the color in the true name

Red dragons are not named "Red-something." The color belongs in the earned title: the Black, the Crimson, the Gold.

### Do let the true name resist translation

Half the menace of a Draconic name is that no one knows what it means. Keep it untranslatable and let the players feel only the weight.

### Don't overuse the apostrophe

It reads as demon or orc flavor. The vast majority of dragon names need none.

### Do keep the true name secret in play

A dragon that hides its real name and goes by a title gives your table a real prize to chase. Learning the name should feel like finding a key.

### Don't make it cute

A dragon named Sparkle undercuts the oldest rule of the tradition. These names are meant to be feared.

## Famous Dragon Names and What They Teach

### Smaug

The template for the talking, hoarding, riddle-loving Western dragon, and the reason Bilbo never gives his own name in the lair. Short, Germanic, and secretly meaning "to squeeze."

### Glaurung

The first of Morgoth's dragons, a cunning manipulator. Two syllables carry a Sindarin root for gold and more menace than most six-syllable names manage.

### Tiamat

The five-headed queen of D&D's evil dragons, her name lifted whole from the Babylonian goddess of primordial chaos. Proof that real mythology is the deepest well.

### Klauth

The Forgotten Realms' most paranoid ancient red, famous for affixing wands to his wings and firing them mid-dive. A hard, clipped Draconic name for a creature with no patience.

### Iymrith

The ancient blue who disguised herself as a storm giant to engineer a kingdom's collapse. A sibilant, sliding name that suits a schemer.

### Balerion the Black Dread

The largest of Westeros's dragons, who carried Aegon the Conqueror and cast a shadow said to swallow towns. The cleanest model for the aristocratic Valyrian register.

## A Simple Dragon Name Generator Formula

When you need a dragon name fast, run these four steps.

### Step 1: Choose the tradition

* D&D Chromatic or Metallic
* Gem dragon
* Tolkien-Western
* Valyrian
* Wild / locally named

### Step 2: Build the true name

For the long Draconic style, fuse three pieces:

* Vos / Khad / Thar / Sel + sagri / guzan / phari + moth / dimar / ix

For Tolkien-Western, keep it short and blunt: Draum, Khorth, Glaur.

### Step 3: Earn a title (optional)

Pick a shape:

* "the X": color, terrain, or deed (the Ashen Wyrm, the Doom of the Desert)
* Compound kenning: Gnawbone, Bonegrinder, Hollowmaw

### Step 4: Match length to age

Long name for an ancient wyrm. Short and rough for a young drake. Then pair a long true name with a short, punchy title.

If the finished name sounds like something a kingdom would whisper rather than shout, you have it.

## Where to Read More

- **J.R.R. Tolkien's *The Hobbit* and *The Silmarillion*.** Start here for the Western dragon and the philologist's habit of hiding a meaning in every name. Smaug's conversation in the lair is the masterclass.
- **George R.R. Martin's *A Song of Ice and Fire*** and the companion history *Fire & Blood*. The deepest single well of dragon names in modern fantasy, and the clearest model for the aristocratic Valyrian register.
- **The [Forgotten Realms list of dragons](https://forgottenrealms.fandom.com/wiki/List_of_dragons)**, a fan-maintained catalog of Faerûn's wyrms, for the full sound-world of long Draconic names.
- **Ursula K. Le Guin's *A Wizard of Earthsea*.** The novel that fixed the idea of the true name as power, which is why dragons hide their real names at all.
- **The Old English poem *Beowulf*** (any good translation), for the nameless wyrm and the kenning tradition behind every D&D byname.

## Final Thoughts: What Makes a Dragon Name Work?

A great dragon name should feel older than the people afraid of it.

It should be grand, but never silly.

Untranslatable, but not random.

Beautiful in the way a wildfire is beautiful, which is to say from a safe distance.

The best dragon names sound like a word spoken in a tongue that died before the first kingdom rose, paired with a title scorched into the memory of everyone who survived the creature that earned it.

When in doubt, remember the rule:

**The true name should sound ancient. The title should sound earned. Neither should ever sound safe.**

Build both well, and your dragon will arrive already a legend.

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

meta_title: Dragon Name Generator: True Names & Earned Titles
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
  Confidence: high. Strong canonical coverage across D&D/Forgotten Realms, Tolkien, and Valyrian sources plus the Anglo-Saxon kenning grounding. All sections filled except lineage_structure_md (omitted: true dragons have no surname/clan system, which belongs to the separate Dragonborn entity), so only one empty section, well under the flag threshold. gender_notes_md kept short and legitimate (dragon true names are not reliably gendered). Component pools healthy at 75 given / 75 epithet. Suggested follow-up entities: the six variant_of dragon types above are the highest-value builds, especially Valyrian Dragon and Chromatic Dragon, which have the deepest distinct sound-worlds. Dragonborn is a strong separate entity (clan + personal + childhood nickname system, gendered). Tiamat and Bahamut could become named-character pages rather than generators.
last_reviewed_by: agent
last_reviewed_at: 2026-06-11T23:51:23.544Z

generation_rules: |
  Build a dragon name in two parts: a long sonorous personal (true) name, plus an optional descriptive byname or earned title.
  
  PERSONAL NAME (given): The core component. Favor hard consonants (k, g, d, th), sibilants (s, z, x), and rolling multi-syllable structures that feel ancient and untranslatable. Default to the LONG bucket; ancient wyrms carry the grandest names. Common endings: -or, -ax, -is, -anth, -yt, -ix, and sibilant clusters. Short personal names (1-2 syllables) suit Tolkien-Western or Valyrian registers and should read as etymologically tight rather than ornate (compact and blunt, like a word that means 'to crush'). At most one apostrophe, used mid-name to break a consonant run, never decoratively. Each generated name must carry an invented pronunciation (e.g. 'klaw-RAS-ti-mor') and an evocative meaning phrase. Representative canonical feel only, do not reuse: Klauth, Iymrith, Thauglorimorgorus, Arauthator, Smaug, Glaurung, Balerion, Caraxes.
  
  BYNAME / TITLE (epithet): Optional and central to the D&D register, which follows the Anglo-Saxon kenning tradition. Two flavors: a 'the X' title (the Black Wyrm, the Skull Mountain) or a compound nickname (Gnawbone, Doombringer). Color, hoard, terrain, or a single feared deed should drive it. Keep titles to one to three words. Representative canonical feel only: Old Gnawbone, the Black Dread, Doom of the Desert, Doombringer, Sheepstealer, Grey Ghost, the Cannibal, the Black Wyrm.
  
  No surname or clan component exists for true dragons (that belongs to Dragonborn). Do not gender the personal names. Pair a long ornate given with a punchy short epithet for the strongest results.
---

## intro_md

A dragon's name is a weapon, and everyone at the table knows it. The oldest wyrms guard their true names the way they guard gold, because to speak a dragon's real name is to hold a sliver of power over it. That single idea shapes how dragons are named across almost every fantasy tradition.

Most dragon names come in two parts. There's the long, rolling personal name that sounds like it predates human speech, and there's the byname or title the dragon earned through one terrible deed. Here's how the two pieces work, and how to build a name that sounds like it has been feared for a thousand years.

## lore_md

Modern fantasy dragons begin with one book. J.R.R. Tolkien gave the archetype its shape in *The Hobbit* with Smaug, then deepened it in *The Silmarillion* with older wyrms like Glaurung and Ancalagon the Black. Tolkien's names are short and etymologically loaded. As [Wikipedia's overview of his dragons](https://en.wikipedia.org/wiki/Dragons_in_Middle-earth) notes, Smaug's name traces to a Germanic root meaning "to squeeze," which is exactly what a dragon does to a hoard and to the towns around it.

Dungeons & Dragons took the archetype somewhere stranger. Faerunian dragons carry names that run four, five, even six syllables, full of hard stops and hissing clusters that resist translation. The [Forgotten Realms list of dragons](https://forgottenrealms.fandom.com/wiki/List_of_dragons) catalogs hundreds, from the ancient red Klauth, who fixes wands to his wings and fires them mid-dive, to the blue wyrm Iymrith, who wormed her way into a storm giant's court before the events of Storm King's Thunder. Above them all sit Tiamat, the five-headed queen of evil dragons whose name comes from Babylonian myth, and Bahamut, lord of good dragons, whose name comes from Arabic legend.

George R.R. Martin pulled the tradition toward aristocracy. His Valyrian dragons carry names like Balerion that sound noble and dangerous at once, often honoring an ancestor or a fallen lord. Each register sounds different on purpose. A Tolkien name and a D&D name and a Valyrian name would never be mistaken for one another, and that difference is the most useful tool you have when naming your own.

## naming_conventions_md

Dragon names tend to follow a simple two-part shape: a personal (true) name, plus an optional earned title. Build the personal name first.

**Lean on hard sounds.** Draconic-style names favor k, g, d, and th, plus sibilants like s, z, and x. Those consonants give a name teeth. Compare the soft music of an elf name to the granite of Klauth.

**Match length to age.** Short, blunt names (one or two syllables) suit the Tolkien register and read as ancient words rather than ornaments. The longest, most ornate names belong to the oldest wyrms. A six-syllable Draconic name signals a creature that was already old when the kingdoms were young.

**Pick your register and commit.** The three Western traditions don't blend well:
- **Tolkien-Western**: short, meaningful, rooted in Old English or Norse. Think compact and grim.
- **D&D Draconic**: long, rolling, untranslatable, often ending in -or, -ax, -anth, or a sibilant cluster.
- **Valyrian**: clusters of vh, rh, and ks, with endings like -ax, -ion, or -gar. Aristocratic and foreign.

**Keep Eastern dragons separate.** If your world draws on Chinese, Japanese, or Korean myth, follow that phonology instead. A lung dragon's name should never carry a Tolkien sound.

**Use the apostrophe almost never.** It belongs to a few specific Draconic names and reads as orc or demon flavor when overused. One mid-name break at most.

## gender_notes_md

Dragon true names are not reliably gendered. Klauth reads male and Iymrith reads female, but the names themselves don't follow a male-or-female pattern the way human names often do. Build the sound you want and assign the dragon's sex separately. Where gender does surface, it usually shows up in the earned title rather than the personal name, in a word like Queen, Mother, King, or Sovereign.

## epithet_traditions_md

The byname is where a dragon's reputation lives, and in D&D it does heavy lifting. The tradition borrows from Anglo-Saxon kennings, those compressed two-word descriptions that pack a whole story into a label.

Two shapes dominate. The first is a "the X" title built from color, terrain, or a single feared deed: the Black Dread, the Doom of the Desert. The second is a blunt compound nickname, the kind frightened villagers coin: a name like Gnawbone or Sheepstealer that tells you what the dragon does without dressing it up.

Color usually drives the title rather than the personal name. A red dragon might never carry "red" in its true name, then collect a dozen titles soaked in fire and blood. The best bynames are earned, not given. Pick the one deed your dragon is infamous for, the drowned fleet or the burned harvest, and name it for that.

## subfaction_notes_md

Dragons split into sound-worlds, and choosing one tells the reader where your story sits.

**Chromatic dragons** (D&D's reds, blues, blacks, greens, whites) lean cruel and proud. Their names run long and harsh, paired with menacing titles. Iymrith the blue is the model: a manipulator with a personal name you could never pronounce in anger.

**Metallic dragons** (golds, silvers, bronzes) carry the same Draconic length but often wear nobler titles, the Protector rather than the Devourer. The phonetics match the chromatics; the bynames carry the moral weight.

**Gem dragons** (amethyst, sapphire, topaz) tilt toward the crystalline and psionic. Sharper, cleaner sounds suit them, with a colder edge than the fire-breathers.

**Tolkien-Western dragons** are the outliers. Short, grim, etymological. Glaurung does more with two syllables than a chromatic does with six.

**Valyrian dragons** sound like fallen nobility. Balerion and its kin honor lineage and end in those signature -ax and -ion clusters.

**Eastern lung dragons** stand fully apart, named in the phonology of their source culture. Don't reach for them with a Western palette.

## dos_and_donts_md

**Do match the title to one deed.** A dragon that drowned a fishing fleet becomes the Briny Doom. A specific crime makes a specific name.

**Don't blend registers.** A name like "Balerioth the Sheepstealer" mashes Valyrian sound, Draconic ending, and English kenning into mud. Pick one tradition and stay in it.

**Do scale length to age.** Save your six-syllable monster names for ancient wyrms. A young drake earns a shorter, rougher name and grows into its titles.

**Don't overuse the apostrophe.** It reads as demon or orc flavor. The vast majority of dragon names need none.

**Do let the personal name resist translation.** Half the menace of a Draconic name is that no one knows what it means. Smaug means "to squeeze," but a player hears only the threat.

**Don't put the color in the true name.** Red dragons aren't named "Red-something." The color belongs in the earned title, the Black, the Crimson, the Gold.

**Do keep the true name secret in play.** A dragon that hides its real name and goes by a title gives your table a genuine prize to chase. Learning the name should feel like finding a key.

**Don't make it cute.** A dragon named Sparkle undercuts the oldest rule of the tradition: these names are meant to be feared.

## fun_facts_md

Smaug's name comes from a Germanic verb meaning "to squeeze" or "compress," which fits a creature defined by hoarding. Tolkien, a philologist by trade, almost never picked a sound without a meaning behind it.

The dragon at the end of *Beowulf* is never named at all. Old English literature gave us the wyrm, the draca, and the fyrwyrm, the fire-worm, but left its most famous dragon a nameless force of nature.

The idea that knowing a dragon's true name grants power over it runs from Ursula K. Le Guin's Earthsea to Christopher Paolini's Inheritance Cycle. It's why so many dragons in fiction introduce themselves by title only.

D&D's two greatest dragons borrowed their names from real mythology on opposite sides of the world. Tiamat comes from Babylonian creation myth; Bahamut comes from Arabic legend. Their rivalry is a collision of two ancient pantheons.

## cultural_context_md

Dragon naming sits on top of two older traditions that pull in different directions.

The first is the Anglo-Saxon kenning, the compressed compound that names a thing by what it does. "Whale-road" for the sea, "bone-house" for the body. D&D's bynames are kennings in everything but name: a dragon called Gnawbone or the Skull Mountain is being described, not labeled. The [comparison of dragon traditions at LoreNamer](https://lorenamer.com/blog/dragon-names-fantasy-traditions/) traces this kenning instinct straight through to modern tabletop play.

The second is Tolkien's philology. As a scholar of Old and Middle English, he built names from real linguistic roots, so Glaurung carries a Sindarin element for "gold" and Smaug hides a Germanic verb. That habit set the expectation that a serious dragon name should mean something, even if the meaning stays buried.

Martin's Valyrian dragons add a third layer, naming as aristocratic memory. Many of his dragons, including Balerion, are named to honor a lineage or a fallen lord, which turns each name into a small act of remembrance. Three instincts, then: describe the deed, hide a meaning, honor the line. Most strong dragon names do at least one.

## famous_examples_md

**Smaug** (*The Hobbit*) is the template for the talking, hoarding, riddle-loving Western dragon, and the reason Bilbo never gives his own name in the lair.

**Glaurung** (*The Silmarillion*) is the first of Morgoth's dragons, a cunning manipulator whose two-syllable name carries a Sindarin root for gold.

**Tiamat** is the five-headed queen of D&D's evil dragons, her name lifted from the Babylonian goddess of primordial chaos.

**Bahamut**, the platinum lord of good dragons, takes his name from a colossal fish in Arabic cosmology.

**Klauth** is the Forgotten Realms' most paranoid ancient red, famous for affixing wands to his wings and firing them mid-dive.

**Iymrith** is the ancient blue who disguised herself as a storm giant to engineer a kingdom's collapse in Storm King's Thunder.

**Balerion the Black Dread** carried Aegon the Conqueror, the largest of Westeros's dragons, said to cast a shadow that swallowed towns.

**Caraxes**, the Blood Wyrm, shows the Valyrian sound at its sharpest, all hard clusters and aristocratic menace.

## inspiration_sources_md

**The Hobbit** and **The Silmarillion** by J.R.R. Tolkien. Start here for the Western dragon and the philological naming habit behind it. Smaug's conversation in the lair is the masterclass.

**A Song of Ice and Fire** by George R.R. Martin, plus the *Fire & Blood* history. The deepest single well of dragon names in modern fantasy, and the clearest model for the Valyrian register.

**The [Forgotten Realms list of dragons](https://forgottenrealms.fandom.com/wiki/List_of_dragons)** for the full sound-world of Draconic naming, and the [Draconic language entry](https://forgottenrealms.fandom.com/wiki/Draconic_language) for the phonology underneath it.

**A Wizard of Earthsea** by Ursula K. Le Guin, for the true-name magic that explains why dragons hide their names at all.

**Beowulf**, in any good translation, for the nameless wyrm and the kenning tradition that shapes every D&D byname.

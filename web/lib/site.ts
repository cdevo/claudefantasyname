// Working title — operator confirms before launch (START-HERE.md §5).
export const SITE_NAME = "The Night Atlas";
export const SITE_TAGLINE = "Fantasy name generators, researched and human-curated";

// Audio pronunciation mode (operator decision 2026-06-12): browser speech
// reads English spelling, not our phonetic respellings, so it can contradict
// the authoritative text. "off" until pre-generated TTS files land.
// "browser" re-enables speechSynthesis everywhere in one line.
export const AUDIO_MODE: "off" | "browser" = "off";

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

// Hand-curated hero quick-links (home-page-spec §3.4); rendered only for
// slugs that are actually published.
export const QUICK_LINKS: { label: string; categorySlug: string; entitySlug: string }[] = [
  { label: "D&D Elf", categorySlug: "dnd", entitySlug: "elf" },
  { label: "Tolkien Dwarf", categorySlug: "tolkien", entitySlug: "dwarf" },
  { label: "Dragon", categorySlug: "named-creatures", entitySlug: "dragon" },
  { label: "Drow", categorySlug: "dnd", entitySlug: "drow" },
  { label: "Nord", categorySlug: "elder-scrolls", entitySlug: "nord" },
  { label: "Orc", categorySlug: "wow", entitySlug: "orc" },
];

export const LEGAL_DISCLAIMER = `${SITE_NAME} is an independent fan resource. It is not affiliated with, endorsed by, or sponsored by Wizards of the Coast, the Tolkien Estate, ZeniMax/Bethesda, Blizzard Entertainment, or any other rights holder. All trademarks are the property of their respective owners. Generated names are original creations.`;

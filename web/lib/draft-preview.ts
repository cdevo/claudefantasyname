import "server-only";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import matter from "gray-matter";
import type { EntityRow } from "./queries";

// Preview support (operations §1.4, draft-format §6.6): prose comes from the
// LOCAL draft file, components come live from Supabase. This builds an
// EntityRow-shaped object from the draft so the page can reuse <Guide>.

const DRAFTS_DIR = path.resolve(process.cwd(), "..", "content", "drafts");

const SECTION_KEYS = [
  "intro_md",
  "lore_md",
  "naming_conventions_md",
  "gender_notes_md",
  "lineage_structure_md",
  "epithet_traditions_md",
  "subfaction_notes_md",
  "dos_and_donts_md",
  "fun_facts_md",
  "cultural_context_md",
  "famous_examples_md",
  "inspiration_sources_md",
] as const;

export interface DraftPreview {
  categorySlug: string;
  filePath: string;
  entity: Partial<EntityRow> & {
    slug: string;
    name: string;
    naming_pattern: string | null;
  };
}

export async function loadDraftBySlug(slug: string): Promise<DraftPreview | null> {
  if (!/^[a-z0-9-]+$/.test(slug)) return null;

  let categories: string[];
  try {
    categories = (await readdir(DRAFTS_DIR, { withFileTypes: true }))
      .filter((d) => d.isDirectory())
      .map((d) => d.name);
  } catch {
    return null; // drafts folder absent
  }

  for (const categorySlug of categories) {
    const filePath = path.join(DRAFTS_DIR, categorySlug, `${slug}.md`);
    let raw: string;
    try {
      raw = await readFile(filePath, "utf8");
    } catch {
      continue;
    }

    const { data: fm, content } = matter(raw);

    // Body sections: "## section_md" headers
    const sections: Record<string, string | null> = {};
    let current: string | null = null;
    let buffer: string[] = [];
    const flush = () => {
      if (current && (SECTION_KEYS as readonly string[]).includes(current)) {
        const text = buffer.join("\n").trim();
        if (text) sections[current] = text;
      }
    };
    for (const line of content.split(/\r?\n/)) {
      const m = line.match(/^##\s+([a-z_]+)\s*$/);
      if (m) {
        flush();
        current = m[1];
        buffer = [];
      } else if (current) {
        buffer.push(line);
      }
    }
    flush();

    return {
      categorySlug,
      filePath,
      entity: {
        slug,
        name: (fm.name as string) ?? slug,
        display_name: (fm.display_name as string) ?? null,
        naming_pattern: (fm.naming_pattern as string) ?? null,
        supports_gender: (fm.supports_gender as boolean) ?? true,
        gender_options: (fm.gender_options as string[]) ?? ["male", "female"],
        length_options: (fm.length_options as string[]) ?? ["short", "medium", "long"],
        sources: (fm.sources as EntityRow["sources"]) ?? [],
        citations_render_mode:
          (fm.citations_render_mode as EntityRow["citations_render_mode"]) ??
          "inline_only",
        meta_title: (fm.meta_title as string) ?? null,
        last_reviewed_at: (fm.last_reviewed_at as string) ?? null,
        ...Object.fromEntries(SECTION_KEYS.map((k) => [k, sections[k] ?? null])),
      },
    };
  }
  return null;
}

import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import matter from "gray-matter";
import type { EntityRow } from "./queries";

// Preview support (operations §1.4, draft-format §6.6): prose comes from the
// LOCAL draft file, components come live from Supabase. This builds an
// EntityRow-shaped object from the draft so the page can reuse <Guide>.

const DRAFTS_DIR = path.resolve(process.cwd(), "..", "content", "drafts");

type Section = { heading: string | null; body_md: string };

// Mirror of agent/src/draft.ts parseSections: split on H2 only, drop a leading
// H1, capture content before the first H2 as the headingless lede.
function parseSections(body: string): Section[] {
  const lines = body.split(/\r?\n/);
  let start = 0;
  while (start < lines.length && lines[start].trim() === "") start++;
  if (start < lines.length && /^#\s+\S/.test(lines[start])) {
    lines.splice(0, start + 1);
  }

  const sections: Section[] = [];
  let heading: string | null = null;
  let buffer: string[] = [];
  const flush = () => {
    const content = buffer.join("\n").trim();
    if (heading === null) {
      if (content.length > 0) sections.push({ heading: null, body_md: content });
    } else if (content.length > 0) {
      sections.push({ heading, body_md: content });
    }
  };
  for (const line of lines) {
    const m = line.match(/^##\s+(.+?)\s*$/);
    if (m) {
      flush();
      heading = m[1].trim();
      buffer = [];
    } else {
      buffer.push(line);
    }
  }
  flush();
  return sections;
}

export interface DraftPreview {
  categorySlug: string;
  filePath: string;
  entity: Partial<EntityRow> & {
    slug: string;
    name: string;
    naming_pattern: string | null;
  };
}

export async function loadDraft(
  categorySlug: string,
  slug: string,
): Promise<DraftPreview | null> {
  if (!/^[a-z0-9-]+$/.test(slug) || !/^[a-z0-9-]+$/.test(categorySlug)) {
    return null;
  }

  const filePath = path.join(DRAFTS_DIR, categorySlug, `${slug}.md`);
  let raw: string;
  try {
    raw = await readFile(filePath, "utf8");
  } catch {
    return null; // no draft for this category/slug
  }

  const { data: fm, content } = matter(raw);
  const sections = parseSections(content);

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
        sections,
    },
  };
}

import matter from "gray-matter";
import path from "node:path";

// Draft parsing + validation gates (draft-format.md §3-5). Pure: no I/O,
// no DB. Failures here mean no writes ever happen (publish-script.md §3).

// Guides are a flexible, ordered list of sections (draft-format §5). Each is a
// human "## Heading" + body markdown; sub-structure inside a body uses ### or
// deeper. The first element may be a headingless lede (content before the first
// "## "), rendered above the first heading and feeding the hero subtitle.
export interface Section {
  heading: string | null; // null = lede
  body_md: string;
}

export const COMPONENT_TYPES = [
  "given",
  "family",
  "clan",
  "epithet",
  "title",
  "child",
] as const;

const GENERATION_MODES = ["invented", "curated", "hybrid"];
const RELATIONSHIP_TYPES = [
  "subrace_of",
  "parent_of",
  "related_to",
  "rivals_with",
  "derived_from",
  "variant_of",
  "same_universe",
];

export interface DraftSource {
  id?: string;
  url: string;
  title: string;
  source_type?: string;
  used_inline?: boolean;
  snippet?: string;
  notes?: string;
}

export interface DraftRelationship {
  to_entity_slug_proposed: string;
  relationship: string;
  notes?: string;
  status?: string;
}

export interface Draft {
  frontmatter: Record<string, unknown>;
  sections: Section[];
}

// Split a draft body into ordered sections. Splits on H2 ("## ") only; a
// leading H1 title is dropped (the page renders its own H1 from the entity
// name); content before the first H2 becomes the headingless lede.
export function parseSections(body: string, errors: string[] = []): Section[] {
  const lines = body.split(/\r?\n/);

  // Drop a single leading H1 title if present.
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
    } else if (content.length === 0) {
      errors.push(`Section "## ${heading}" is present but empty`);
    } else {
      sections.push({ heading, body_md: content });
    }
  };

  for (const line of lines) {
    const m = line.match(/^##\s+(.+?)\s*$/); // H2 only — "### " won't match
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

export interface ParsedDraft {
  draft: Draft | null;
  errors: string[];
  warnings: string[];
}

export function parseDraft(
  raw: string,
  filePath?: string, // when given, slug/category coherence is checked
): ParsedDraft {
  const errors: string[] = [];
  const warnings: string[] = [];

  let fm: Record<string, unknown>;
  let body: string;
  try {
    const parsed = matter(raw);
    fm = parsed.data as Record<string, unknown>;
    body = parsed.content;
  } catch (err) {
    return {
      draft: null,
      errors: [`Malformed YAML frontmatter: ${(err as Error).message}`],
      warnings,
    };
  }

  // ---- body sections (§5.2): flexible "## Heading" blocks + optional lede ----
  const sections = parseSections(body, errors);
  if (sections.length === 0) {
    errors.push("Draft body has no sections");
  }

  // ---- frontmatter (§5.1) ----
  for (const field of ["slug", "category_slug", "name"]) {
    if (!fm[field] || typeof fm[field] !== "string") {
      errors.push(`Missing required frontmatter field "${field}"`);
    }
  }

  if (filePath) {
    const base = path.basename(filePath).replace(/\.md$/, "");
    const folder = path.basename(path.dirname(filePath));
    if (typeof fm.slug === "string" && fm.slug !== base) {
      errors.push(`slug "${fm.slug}" does not match filename "${base}.md"`);
    }
    if (typeof fm.category_slug === "string" && fm.category_slug !== folder) {
      errors.push(`category_slug "${fm.category_slug}" does not match folder "${folder}"`);
    }
  }

  if (fm.generation_mode !== undefined && !GENERATION_MODES.includes(fm.generation_mode as string)) {
    errors.push(`generation_mode "${fm.generation_mode}" is not one of ${GENERATION_MODES.join("/")}`);
  }

  if (fm.supports_gender === true) {
    if (!Array.isArray(fm.gender_options) || fm.gender_options.length === 0) {
      errors.push("supports_gender is true but gender_options is empty");
    }
  }
  if (fm.supports_lineage === true && !fm.lineage_label) {
    errors.push("supports_lineage is true but lineage_label is not set");
  }
  if (fm.supports_epithet === true && !fm.epithet_label) {
    errors.push("supports_epithet is true but epithet_label is not set");
  }

  if (typeof fm.naming_pattern === "string") {
    const types = [...fm.naming_pattern.matchAll(/\{([a-z]+)\??\}/g)].map((m) => m[1]);
    if (types.length === 0) {
      errors.push(`naming_pattern "${fm.naming_pattern}" contains no component slots`);
    }
    for (const t of types) {
      if (!COMPONENT_TYPES.includes(t as (typeof COMPONENT_TYPES)[number])) {
        errors.push(`naming_pattern references invalid component type "${t}"`);
      }
    }
  } else {
    errors.push('Missing required frontmatter field "naming_pattern"');
  }

  if (Array.isArray(fm.sources)) {
    fm.sources.forEach((s: DraftSource, i: number) => {
      if (!s?.url || !s?.title) {
        errors.push(`sources[${i}] is missing url or title`);
      }
    });
  }

  if (Array.isArray(fm.relationships)) {
    fm.relationships.forEach((r: DraftRelationship, i: number) => {
      if (!RELATIONSHIP_TYPES.includes(r?.relationship)) {
        errors.push(`relationships[${i}] has invalid relationship "${r?.relationship}"`);
      }
      if (!r?.to_entity_slug_proposed) {
        errors.push(`relationships[${i}] is missing to_entity_slug_proposed`);
      }
    });
  }

  return {
    draft: errors.length === 0 ? { frontmatter: fm, sections } : null,
    errors,
    warnings,
  };
}

// Pattern slots that are REQUIRED (no `?`) — these carry the 30-approved floor.
export function requiredTypes(pattern: string): string[] {
  return [...pattern.matchAll(/\{([a-z]+)\}/g)].map((m) => m[1]);
}

// Map draft → p_entity_data for publish_entity (schema-spec §2).
export function buildEntityData(
  draft: Draft,
  categoryId: string,
): Record<string, unknown> {
  const fm = draft.frontmatter;
  return {
    slug: fm.slug,
    category_id: categoryId,
    name: fm.name,
    display_name: fm.display_name ?? null,
    display_order: fm.display_order ?? 0,
    generation_mode: fm.generation_mode ?? "invented",
    naming_pattern: fm.naming_pattern,
    supports_gender: fm.supports_gender ?? true,
    gender_options: fm.gender_options ?? ["male", "female"],
    supports_lineage: fm.supports_lineage ?? false,
    lineage_label: fm.lineage_label ?? null,
    supports_epithet: fm.supports_epithet ?? false,
    epithet_label: fm.epithet_label ?? null,
    length_options: fm.length_options ?? ["short", "medium", "long"],
    default_filters: fm.default_filters ?? {},
    prompt_template: fm.prompt_template ?? null,
    generation_rules: fm.generation_rules ?? null,
    sections: draft.sections,
    sources: fm.sources ?? [],
    citations_render_mode: fm.citations_render_mode ?? "inline_only",
    meta_title: fm.meta_title ?? null,
    meta_description: fm.meta_description ?? null,
    canonical_url: fm.canonical_url ?? null,
    editor_notes: fm.editor_notes ?? null,
    last_reviewed_by: fm.last_reviewed_by ?? null,
    last_reviewed_at: fm.last_reviewed_at ?? null,
    keyword_target: fm.keyword_target ?? null,
    keyword_difficulty: fm.keyword_difficulty ?? null,
    search_volume: fm.search_volume ?? null,
  };
}

export function buildRelationships(draft: Draft): Record<string, unknown>[] {
  const rels = draft.frontmatter.relationships;
  if (!Array.isArray(rels)) return [];
  return rels.map((r: DraftRelationship) => ({
    to_entity_slug_proposed: r.to_entity_slug_proposed,
    relationship: r.relationship,
    notes: r.notes ?? null,
    surfaced_by: "agent",
    status: r.status ?? "proposed",
  }));
}

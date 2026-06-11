import type { SupabaseClient } from "@supabase/supabase-js";
import type { ComponentType } from "./name-composition";

// Public read queries shared by entity/category pages. All run under the
// anon key + RLS unless a service client is passed (preview route).

export interface CategoryRow {
  id: string;
  slug: string;
  name: string;
  description_md: string | null;
  hero_copy_md: string | null;
  meta_title: string | null;
  meta_description: string | null;
}

export interface EntityRow {
  id: string;
  slug: string;
  category_id: string;
  name: string;
  display_name: string | null;
  naming_pattern: string | null;
  supports_gender: boolean;
  gender_options: string[];
  length_options: string[];
  supports_lineage: boolean;
  lineage_label: string | null;
  supports_epithet: boolean;
  epithet_label: string | null;
  intro_md: string | null;
  lore_md: string | null;
  naming_conventions_md: string | null;
  gender_notes_md: string | null;
  lineage_structure_md: string | null;
  epithet_traditions_md: string | null;
  subfaction_notes_md: string | null;
  dos_and_donts_md: string | null;
  fun_facts_md: string | null;
  cultural_context_md: string | null;
  famous_examples_md: string | null;
  inspiration_sources_md: string | null;
  sources: { title?: string; url?: string; note?: string }[];
  citations_render_mode: "inline_only" | "inline_and_appendix" | "appendix_only";
  meta_title: string | null;
  meta_description: string | null;
  canonical_url: string | null;
  structured_data: Record<string, unknown> | null;
  last_reviewed_at: string | null;
  published_at: string | null;
}

const ENTITY_COLUMNS =
  "id, slug, category_id, name, display_name, naming_pattern, supports_gender, gender_options, length_options, supports_lineage, lineage_label, supports_epithet, epithet_label, intro_md, lore_md, naming_conventions_md, gender_notes_md, lineage_structure_md, epithet_traditions_md, subfaction_notes_md, dos_and_donts_md, fun_facts_md, cultural_context_md, famous_examples_md, inspiration_sources_md, sources, citations_render_mode, meta_title, meta_description, canonical_url, structured_data, last_reviewed_at, published_at";

export async function getCategory(
  supabase: SupabaseClient,
  slug: string,
): Promise<CategoryRow | null> {
  const { data } = await supabase
    .from("categories")
    .select(
      "id, slug, name, description_md, hero_copy_md, meta_title, meta_description",
    )
    .eq("slug", slug)
    .single();
  return data;
}

export async function getEntity(
  supabase: SupabaseClient,
  categoryId: string,
  entitySlug: string,
): Promise<EntityRow | null> {
  const { data } = await supabase
    .from("entities")
    .select(ENTITY_COLUMNS)
    .eq("slug", entitySlug)
    .eq("category_id", categoryId)
    .single();
  return data as EntityRow | null;
}

export async function getCategoryEntities(
  supabase: SupabaseClient,
  categoryId: string,
): Promise<Pick<EntityRow, "id" | "slug" | "name" | "display_name">[]> {
  const { data } = await supabase
    .from("entities")
    .select("id, slug, name, display_name")
    .eq("category_id", categoryId)
    .order("display_order");
  return data ?? [];
}

// Approved counts per component type — drives the child-mode toggle
// (composition-spec §5) and floor indicators.
export async function getApprovedCounts(
  supabase: SupabaseClient,
  entityId: string,
): Promise<Record<ComponentType, number>> {
  const { data } = await supabase
    .from("name_components")
    .select("component_type")
    .eq("entity_id", entityId)
    .eq("status", "approved");

  const counts = {
    given: 0,
    family: 0,
    clan: 0,
    epithet: 0,
    title: 0,
    child: 0,
  } as Record<ComponentType, number>;
  for (const row of data ?? []) {
    counts[row.component_type as ComponentType]++;
  }
  return counts;
}

export interface RelatedEntity {
  slug: string;
  name: string;
  display_name: string | null;
  category_slug: string;
  relationship: string;
}

// Accepted relationships in both directions, resolved to published entities.
export async function getRelatedEntities(
  supabase: SupabaseClient,
  entityId: string,
): Promise<RelatedEntity[]> {
  const { data: rels } = await supabase
    .from("entity_relationships")
    .select("from_entity_id, to_entity_id, relationship")
    .eq("status", "accepted")
    .or(`from_entity_id.eq.${entityId},to_entity_id.eq.${entityId}`);

  const otherIds = [
    ...new Set(
      (rels ?? [])
        .map((r) =>
          r.from_entity_id === entityId ? r.to_entity_id : r.from_entity_id,
        )
        .filter((id): id is string => !!id),
    ),
  ];
  if (otherIds.length === 0) return [];

  const { data: entities } = await supabase
    .from("entities")
    .select("id, slug, name, display_name, categories(slug)")
    .in("id", otherIds);

  return (entities ?? []).map((e) => {
    const rel = (rels ?? []).find(
      (r) => r.from_entity_id === e.id || r.to_entity_id === e.id,
    );
    const cat = e.categories as unknown as { slug: string } | null;
    return {
      slug: e.slug,
      name: e.name,
      display_name: e.display_name,
      category_slug: cat?.slug ?? "",
      relationship: rel?.relationship ?? "related_to",
    };
  });
}

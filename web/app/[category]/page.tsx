import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { createPublicClient } from "@/lib/supabase/public";
import { getCategory } from "@/lib/queries";
import { getNamesForEntity, type ComponentType } from "@/lib/name-composition";
import { SceneBand } from "@/components/experience/SceneBand";
import { DioramaCard } from "@/components/experience/DioramaCard";
import { REALM_LABELS, type Realm } from "@/components/experience/realm-art";
import {
  CategoryGenerator,
  type SelectableEntity,
} from "@/components/generator/CategoryGenerator";

// Category page — "Arriving in a Realm" (pages-and-generator-spec §4,
// experience-spec §2.2). Scene band, generator in category mode, entity grid.
export const revalidate = 86400;

type Params = { category: string };

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { category: slug } = await params;
  const category = await getCategory(createPublicClient(), slug);
  if (!category) return {};
  return {
    title: category.meta_title ?? `${category.name} Name Generators`,
    description: category.meta_description ?? category.description_md ?? undefined,
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { category: slug } = await params;
  const supabase = createPublicClient();
  const category = await getCategory(supabase, slug);
  if (!category) notFound();

  const { data: entities } = await supabase
    .from("entities")
    .select(
      "id, slug, name, display_name, naming_pattern, supports_gender, gender_options, length_options",
    )
    .eq("category_id", category.id)
    .order("display_order");

  // Per-entity approved child counts in one query (drives child toggles).
  const ids = (entities ?? []).map((e) => e.id);
  const childCounts = new Map<string, number>();
  if (ids.length > 0) {
    const { data: childRows } = await supabase
      .from("name_components")
      .select("entity_id")
      .in("entity_id", ids)
      .eq("component_type", "child" satisfies ComponentType)
      .eq("status", "approved");
    for (const row of childRows ?? []) {
      childCounts.set(row.entity_id, (childCounts.get(row.entity_id) ?? 0) + 1);
    }
  }

  const selectable: SelectableEntity[] = (entities ?? []).map((e) => ({
    id: e.id,
    slug: e.slug,
    name: e.display_name ?? e.name,
    categorySlug: category.slug,
    supportsGender: e.supports_gender,
    genderOptions: e.gender_options ?? [],
    lengthOptions: e.length_options ?? ["short", "medium", "long"],
    childCount: childCounts.get(e.id) ?? 0,
  }));

  // Featured entity (display_order winner): server-render its first batch.
  const featured = (entities ?? [])[0];
  const initial = featured
    ? await getNamesForEntity(supabase, featured, { count: 12 })
    : { names: [] as never[], reason: "no_entities" };

  const realm = (
    Object.keys(REALM_LABELS).includes(category.slug)
      ? category.slug
      : "generic-fantasy"
  ) as Realm;

  return (
    <div className="pb-16">
      <SceneBand realm={realm}>
        <h1
          className="px-6 text-center font-display text-4xl md:text-5xl"
          style={{ textShadow: "var(--glow-cyan)" }}
        >
          {category.name} Name Generators
        </h1>
      </SceneBand>

      <div className="mx-auto -mt-10 max-w-5xl px-6">
        {selectable.length > 0 ? (
          <CategoryGenerator
            entities={selectable}
            featuredInitialNames={initial.names}
            featuredInitialReason={"reason" in initial ? initial.reason : undefined}
          />
        ) : (
          <p
            className="p-10 text-center font-body"
            style={{ color: "var(--text-secondary)" }}
          >
            The first generators for this realm are being researched — check
            back soon.
          </p>
        )}
      </div>

      {/* Entity grid — the main browse surface (§4.4) */}
      {selectable.length > 0 && (
        <div className="mx-auto mt-16 grid max-w-6xl gap-6 px-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {selectable.map((e) => (
            <DioramaCard
              key={e.id}
              realm={realm}
              title={e.name}
              href={`/${category.slug}/${e.slug}`}
            />
          ))}
        </div>
      )}

      {/* Category prose below the grid (§4.5) */}
      {(category.hero_copy_md || category.description_md) && (
        <div
          className="guide-content prose-night mx-auto mt-16 max-w-3xl px-6"
          style={{
            fontFamily: "var(--font-body)",
            lineHeight: "var(--leading-relaxed)",
          }}
        >
          <ReactMarkdown remarkPlugins={[remarkGfm]}>
            {category.hero_copy_md ?? category.description_md ?? ""}
          </ReactMarkdown>
        </div>
      )}
    </div>
  );
}

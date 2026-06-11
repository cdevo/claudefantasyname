import Link from "next/link";
import { createPublicClient } from "@/lib/supabase/public";
import { getNamesForEntity } from "@/lib/name-composition";
import { QUICK_LINKS, SITE_NAME, SITE_URL } from "@/lib/site";
import { HomeHero } from "@/components/home/HomeHero";
import { HeroSearch } from "@/components/home/HeroSearch";
import { DioramaCard } from "@/components/experience/DioramaCard";
import { REALM_LABELS, type Realm } from "@/components/experience/realm-art";
import { GeneratorWidget } from "@/components/generator/GeneratorWidget";
import type { NavEntity } from "@/components/chrome/NavBar";

// Home — "The Descent" (home-page-spec + experience-spec §2.1).
// Zones: hero → category grid → featured generator → value props →
// recently added (≥10 published) → Campfire footer (shared layout).
export const revalidate = 86400;

export default async function Home() {
  const supabase = createPublicClient();

  const [{ data: categories }, { data: entities }] = await Promise.all([
    supabase
      .from("categories")
      .select("id, slug, name, description_md, display_order")
      .order("display_order"),
    supabase
      .from("entities")
      .select(
        "id, slug, name, display_name, category_id, display_order, naming_pattern, supports_gender, gender_options, length_options, updated_at",
      )
      .order("display_order"),
  ]);

  const byCategory = new Map<string, NonNullable<typeof entities>>();
  for (const e of entities ?? []) {
    const list = byCategory.get(e.category_id) ?? [];
    list.push(e);
    byCategory.set(e.category_id, list);
  }

  const searchIndex: NavEntity[] = (entities ?? []).map((e) => {
    const cat = (categories ?? []).find((c) => c.id === e.category_id);
    return {
      slug: e.slug,
      name: e.display_name ?? e.name,
      categorySlug: cat?.slug ?? "",
      categoryName: cat?.name ?? "",
    };
  });

  // Quick chips: hand-curated, shown only when the target is published.
  const publishedSlugs = new Set(
    (entities ?? []).map((e) => {
      const cat = (categories ?? []).find((c) => c.id === e.category_id);
      return `${cat?.slug}/${e.slug}`;
    }),
  );
  const chips = QUICK_LINKS.filter((q) =>
    publishedSlugs.has(`${q.categorySlug}/${q.entitySlug}`),
  );

  // Featured generator: operator-set slug, else the first published entity.
  const featuredSlug = process.env.FEATURED_ENTITY_SLUG;
  const featured =
    (entities ?? []).find((e) => e.slug === featuredSlug) ?? (entities ?? [])[0];
  const featuredCategory = featured
    ? (categories ?? []).find((c) => c.id === featured.category_id)
    : undefined;
  const featuredInitial = featured
    ? await getNamesForEntity(supabase, featured, { count: 12 })
    : null;
  const featuredReason =
    featuredInitial && "reason" in featuredInitial
      ? (featuredInitial.reason as string)
      : undefined;

  let featuredChildCount = 0;
  if (featured) {
    const { count } = await supabase
      .from("name_components")
      .select("id", { count: "exact", head: true })
      .eq("entity_id", featured.id)
      .eq("component_type", "child")
      .eq("status", "approved");
    featuredChildCount = count ?? 0;
  }

  // Recently added: display condition, not deferral (reconciliation note).
  const recentlyAdded =
    (entities ?? []).length >= 10
      ? [...(entities ?? [])]
          .sort(
            (a, b) =>
              new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime(),
          )
          .slice(0, 8)
      : [];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: SITE_URL,
    potentialAction: {
      "@type": "SearchAction",
      target: { "@type": "EntryPoint", urlTemplate: `${SITE_URL}/?q={search_term_string}` },
      "query-input": "required name=search_term_string",
    },
  };

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Zone 1: Hero */}
      <HomeHero>
        <div className="px-6 text-center">
          <h1
            className="font-display text-4xl md:text-6xl"
            style={{
              color: "var(--text-primary)",
              letterSpacing: "var(--tracking-tight)",
              textShadow: "0 2px 8px rgba(0,0,0,0.6), var(--glow-cyan-soft)",
            }}
          >
            {SITE_NAME}
          </h1>
          <p
            className="mx-auto mt-3 max-w-xl font-body text-lg md:text-2xl"
            style={{ color: "var(--text-secondary)" }}
          >
            Authentic names for every world you build.
          </p>
          <div className="mt-8">
            <HeroSearch searchIndex={searchIndex} />
          </div>
          {chips.length > 0 && (
            <ul className="mt-5 flex flex-wrap items-center justify-center gap-2">
              {chips.map((c) => (
                <li key={c.label}>
                  <Link
                    href={`/${c.categorySlug}/${c.entitySlug}`}
                    className="block px-4 py-1.5 font-ui text-sm transition-all"
                    style={{
                      color: "var(--text-secondary)",
                      background: "rgba(28, 35, 86, 0.7)",
                      border: "1px solid var(--border-default)",
                      borderRadius: "var(--radius-full)",
                    }}
                  >
                    {c.label}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </HomeHero>

      {/* Zone 2: Featured generator — moved above the grid (operator call,
          2026-06-11): visitors get hands-on value before browsing. */}
      {featured && featuredCategory && featuredInitial && (
        <section aria-label="Featured generator" className="mx-auto max-w-5xl px-6 pt-16">
          <h2 className="mb-6 font-display text-3xl">Try it</h2>
          <GeneratorWidget
            entity={{
              id: featured.id,
              slug: featured.slug,
              categorySlug: featuredCategory.slug,
              supportsGender: featured.supports_gender,
              genderOptions: featured.gender_options ?? [],
              lengthOptions: featured.length_options ?? ["short", "medium", "long"],
              childCount: featuredChildCount,
            }}
            initialNames={featuredInitial.names}
            initialReason={featuredReason}
          />
          <p className="mt-4 font-body text-sm">
            <Link
              href={`/${featuredCategory.slug}/${featured.slug}`}
              style={{ color: "var(--text-link)" }}
            >
              See the full guide for {featured.display_name ?? featured.name} →
            </Link>
          </p>
        </section>
      )}

      {/* Zone 3: Category grid */}
      <section aria-label="Categories" className="mx-auto max-w-6xl px-6 py-16">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {(categories ?? []).map((cat) => {
            const catEntities = byCategory.get(cat.id) ?? [];
            const realm = (
              Object.keys(REALM_LABELS).includes(cat.slug)
                ? cat.slug
                : "generic-fantasy"
            ) as Realm;
            return (
              <div key={cat.slug} className="flex flex-col">
                <DioramaCard
                  realm={realm}
                  title={cat.name}
                  description={cat.description_md ?? undefined}
                  href={`/${cat.slug}`}
                />
                <div className="px-6 pb-4 pt-3">
                  {catEntities.length > 0 && (
                    <p className="font-body text-sm" style={{ color: "var(--text-muted)" }}>
                      Featured:{" "}
                      {catEntities.slice(0, 5).map((e, i) => (
                        <span key={e.slug}>
                          {i > 0 && " · "}
                          <Link
                            href={`/${cat.slug}/${e.slug}`}
                            style={{ color: "var(--text-link)" }}
                          >
                            {e.display_name ?? e.name}
                          </Link>
                        </span>
                      ))}
                    </p>
                  )}
                  <Link
                    href={`/${cat.slug}`}
                    className="mt-1 block font-ui text-xs tracking-wide"
                    style={{ color: "var(--text-muted)" }}
                  >
                    {catEntities.length > 0
                      ? `${catEntities.length} generator${catEntities.length === 1 ? "" : "s"} →`
                      : "explore the realm →"}
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Zone 4: Value prop strip */}
      <section
        aria-label="Why this site"
        className="mx-auto mt-12 max-w-6xl px-6"
      >
        <div
          className="grid gap-px overflow-hidden md:grid-cols-3"
          style={{
            background: "var(--border-subtle)",
            borderRadius: "var(--radius-lg)",
            border: "1px solid var(--border-subtle)",
          }}
        >
          {[
            {
              title: "Lore-accurate",
              body: "Every name pool is grounded in the actual source material — naming conventions, not random syllables.",
            },
            {
              title: "Human-curated",
              body: "Every single name is reviewed and approved by a person before it can appear here.",
            },
            {
              title: "Pronunciation built in",
              body: "Every name ships with a respelling, audio, and what it evokes — no guessing at the campfire.",
            },
          ].map((v) => (
            <div key={v.title} className="p-8" style={{ background: "var(--bg-surface)" }}>
              <h2 className="font-display text-xl" style={{ color: "var(--highlight-cyan)" }}>
                {v.title}
              </h2>
              <p
                className="mt-2 font-body text-sm"
                style={{ color: "var(--text-secondary)", lineHeight: "var(--leading-normal)" }}
              >
                {v.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Zone 5: Recently added (renders at ≥10 published) */}
      {recentlyAdded.length > 0 && (
        <section aria-label="Recently added" className="mx-auto mt-16 max-w-6xl px-6">
          <h2 className="mb-4 font-display text-2xl">Recently added</h2>
          <ul className="flex gap-4 overflow-x-auto pb-2">
            {recentlyAdded.map((e) => {
              const cat = (categories ?? []).find((c) => c.id === e.category_id);
              return (
                <li key={e.slug} className="w-56 shrink-0">
                  <Link
                    href={`/${cat?.slug}/${e.slug}`}
                    className="block h-full p-4"
                    style={{
                      background: "var(--bg-surface)",
                      border: "1px solid var(--border-subtle)",
                      borderRadius: "var(--radius-md)",
                    }}
                  >
                    <span className="font-display block text-lg">
                      {e.display_name ?? e.name}
                    </span>
                    <span className="font-ui text-xs" style={{ color: "var(--text-muted)" }}>
                      {cat?.name}
                    </span>
                    <span
                      className="mt-2 block font-ui text-xs"
                      style={{ color: "var(--text-link)" }}
                    >
                      Generate names →
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <div className="pb-8" />
    </div>
  );
}

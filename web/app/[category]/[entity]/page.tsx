import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createPublicClient } from "@/lib/supabase/public";
import {
  getApprovedCounts,
  getCategory,
  getEntity,
  getRelatedEntities,
} from "@/lib/queries";
import { getNamesForEntity } from "@/lib/name-composition";
import { SITE_NAME } from "@/lib/site";
import { GeneratorWidget } from "@/components/generator/GeneratorWidget";
import { Guide, guideSections } from "@/components/guide/Guide";

// Entity page — "The Codex Entry" (pages-and-generator-spec §3).
// ISR: revalidated on publish via /api/revalidate, 24h safety net (PRD §7).
export const revalidate = 86400;

type Params = { category: string; entity: string };

async function loadPage(params: Params) {
  const supabase = createPublicClient();
  const category = await getCategory(supabase, params.category);
  if (!category) return null;
  const entity = await getEntity(supabase, category.id, params.entity);
  if (!entity) return null;
  return { supabase, category, entity };
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const loaded = await loadPage(await params);
  if (!loaded) return {};
  const { entity, category } = loaded;
  const title =
    entity.meta_title ?? `${entity.display_name ?? entity.name} Name Generator`;
  return {
    title,
    description: entity.meta_description ?? undefined,
    alternates: entity.canonical_url
      ? { canonical: entity.canonical_url }
      : undefined,
    openGraph: {
      title,
      description: entity.meta_description ?? undefined,
      type: "article",
      siteName: SITE_NAME,
    },
    other: { "article:section": category.name },
  };
}

export default async function EntityPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const resolved = await params;
  const loaded = await loadPage(resolved);
  if (!loaded) notFound();
  const { supabase, category, entity } = loaded;

  const [counts, related, initial] = await Promise.all([
    getApprovedCounts(supabase, entity.id),
    getRelatedEntities(supabase, entity.id),
    // First batch composed directly server-side — no HTTP hop
    // (composition-spec §6). ISR keeps it stable per cached page.
    getNamesForEntity(supabase, entity, { count: 12 }),
  ]);

  const title = entity.display_name ?? entity.name;
  const sections = guideSections(entity);

  // Hero subtitle: first prose line of the lede (skip list items, rules, headings).
  const leadBody = entity.sections?.[0]?.body_md ?? "";
  const heroLede =
    leadBody
      .split(/\n+/)
      .map((l) => l.trim())
      .find((l) => l && !/^[-*#>|]/.test(l) && !/^\d+\./.test(l)) ?? "";

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      entity.structured_data ?? {
        "@type": "Article",
        headline: entity.meta_title ?? `${title} Name Generator`,
        description: entity.meta_description ?? undefined,
        author: { "@type": "Person", name: "Chris" },
        dateModified: entity.last_reviewed_at ?? entity.published_at,
        datePublished: entity.published_at,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: SITE_NAME, item: "/" },
          {
            "@type": "ListItem",
            position: 2,
            name: category.name,
            item: `/${category.slug}`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: title,
            item: `/${category.slug}/${entity.slug}`,
          },
        ],
      },
    ],
  };

  return (
    <div className="pb-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Compact hero: H1 + one sentence, generator at/near the fold (§3.2) */}
      <header className="mx-auto max-w-5xl px-6 pt-10 pb-6">
        <nav aria-label="Breadcrumb" className="mb-3 font-ui text-xs">
          <Link href={`/${category.slug}`} style={{ color: "var(--text-muted)" }}>
            {category.name}
          </Link>
          <span aria-hidden style={{ color: "var(--text-muted)" }}>
            {" "}
            /{" "}
          </span>
          <span style={{ color: "var(--text-secondary)" }}>{title}</span>
        </nav>
        <h1
          className="font-display text-4xl md:text-5xl"
          style={{ textShadow: "var(--glow-cyan-soft)" }}
        >
          {title} Name Generator
        </h1>
        {heroLede && (
          <p
            className="mt-3 max-w-2xl font-body text-lg"
            style={{ color: "var(--text-secondary)" }}
          >
            {heroLede.replace(/[#*_>`]/g, "").trim()}
          </p>
        )}
      </header>

      {/* Generator */}
      <div className="mx-auto max-w-5xl px-6">
        <GeneratorWidget
          entity={{
            id: entity.id,
            slug: entity.slug,
            categorySlug: category.slug,
            supportsGender: entity.supports_gender,
            genderOptions: entity.gender_options ?? [],
            lengthOptions: entity.length_options ?? ["short", "medium", "long"],
            childCount: counts.child,
          }}
          initialNames={initial.names}
          initialReason={"reason" in initial ? initial.reason : undefined}
        />
      </div>

      {/* Byline (operations §5) */}
      <p
        className="mx-auto mt-6 max-w-5xl px-6 font-body text-sm"
        style={{ color: "var(--text-muted)" }}
      >
        Researched &amp; curated by{" "}
        <Link href="/about" style={{ color: "var(--text-link)" }}>
          Chris
        </Link>
        {entity.last_reviewed_at &&
          ` · Reviewed ${new Date(entity.last_reviewed_at).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}`}
      </p>

      {/* Guide */}
      {sections.length > 0 && (
        <div className="mt-16">
          <Guide entity={entity} />
        </div>
      )}

      {/* Related generators — signposts at a crossroads (experience §2.3) */}
      {related.length > 0 && (
        <nav
          aria-label="Related generators"
          className="mx-auto mt-16 max-w-5xl px-6"
        >
          <h2 className="mb-4 font-display text-2xl">Related generators</h2>
          <ul className="flex flex-wrap gap-3">
            {related.map((r) => (
              <li key={r.slug}>
                <Link
                  href={`/${r.category_slug}/${r.slug}`}
                  className="block px-4 py-2 font-ui text-sm"
                  style={{
                    background: "var(--bg-surface)",
                    border: "1px solid var(--border-subtle)",
                    borderRadius: "var(--radius-md)",
                    color: "var(--text-primary)",
                  }}
                >
                  {r.display_name ?? r.name} →
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}

      {/* Sources appendix (per citations_render_mode) */}
      {entity.citations_render_mode !== "inline_only" &&
        Array.isArray(entity.sources) &&
        entity.sources.length > 0 && (
          <section className="mx-auto mt-16 max-w-5xl px-6">
            <h2 className="mb-4 font-display text-2xl">Sources</h2>
            <ul
              className="list-disc space-y-1 pl-5 font-body text-sm"
              style={{ color: "var(--text-secondary)" }}
            >
              {entity.sources.map((s, i) => (
                <li key={i}>
                  {s.url ? (
                    <a href={s.url} rel="noopener noreferrer">
                      {s.title ?? s.url}
                    </a>
                  ) : (
                    (s.title ?? s.note)
                  )}
                  {s.note && s.title ? ` — ${s.note}` : null}
                </li>
              ))}
            </ul>
          </section>
        )}
    </div>
  );
}

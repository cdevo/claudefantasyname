import type { Metadata } from "next";
import Link from "next/link";
import { createPublicClient } from "@/lib/supabase/public";

// Shared list — "a page torn from a traveler's journal" (PRD §5.5,
// experience-spec §2.4). Pure URL state, no database writes. noindex.

export const metadata: Metadata = {
  title: "A traveler's list of names",
  robots: { index: false, follow: false },
};

export default async function ListPage({
  searchParams,
}: {
  searchParams: Promise<{ e?: string; n?: string }>;
}) {
  const { e: entitySlug, n } = await searchParams;
  const names = (n ?? "")
    .split("~")
    .map((s) => decodeURIComponent(s).trim())
    .filter(Boolean)
    .slice(0, 50);

  // Resolve the generator link if the entity is published.
  let generatorHref: string | null = null;
  let entityName: string | null = null;
  if (entitySlug) {
    const supabase = createPublicClient();
    const { data } = await supabase
      .from("entities")
      .select("slug, name, display_name, categories(slug)")
      .eq("slug", entitySlug)
      .single();
    if (data) {
      const cat = data.categories as unknown as { slug: string } | null;
      if (cat) generatorHref = `/${cat.slug}/${data.slug}`;
      entityName = data.display_name ?? data.name;
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-6 py-16">
      <article
        className="relative p-10"
        style={{
          background: "var(--bg-surface)",
          border: "1px solid var(--border-default)",
          borderRadius: "var(--radius-lg)",
          boxShadow: "var(--shadow-lg)",
        }}
      >
        <p
          className="font-ui text-xs uppercase tracking-wider"
          style={{ color: "var(--text-muted)" }}
        >
          From a traveler&apos;s journal
        </p>
        <h1 className="mt-2 font-display text-3xl">
          {entityName ? `${entityName} names` : "A list of names"}
        </h1>

        {names.length === 0 ? (
          <p className="mt-8 font-body" style={{ color: "var(--text-secondary)" }}>
            This page seems to be blank — the link may be incomplete.
          </p>
        ) : (
          <ul className="mt-8 space-y-3">
            {names.map((name) => (
              <li key={name} className="flex items-center gap-3">
                <svg aria-hidden viewBox="0 0 12 12" className="h-3 w-3 shrink-0">
                  <circle cx="6" cy="6" r="2.5" fill="var(--highlight-cyan)" />
                </svg>
                <span
                  className="font-display text-2xl"
                  style={{
                    color: "var(--highlight-cyan)",
                    textShadow: "var(--glow-cyan-soft)",
                  }}
                >
                  {name}
                </span>
              </li>
            ))}
          </ul>
        )}

        {generatorHref && (
          <p className="mt-10 font-body">
            <Link href={generatorHref} style={{ color: "var(--text-link)" }}>
              Generate your own {entityName} names →
            </Link>
          </p>
        )}
      </article>
    </div>
  );
}

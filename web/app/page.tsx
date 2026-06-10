import Link from "next/link";
import { createPublicClient } from "@/lib/supabase/public";
import { SITE_NAME, SITE_TAGLINE } from "@/lib/site";

// Placeholder home — replaced by the full "Descent" build (home-page-spec).
export default async function Home() {
  const supabase = createPublicClient();
  const { data: categories } = await supabase
    .from("categories")
    .select("slug, name, description_md")
    .order("display_order");

  return (
    <div className="mx-auto max-w-5xl px-6 py-24 text-center">
      <h1
        className="font-display text-5xl md:text-6xl"
        style={{ textShadow: "var(--glow-cyan-soft)" }}
      >
        {SITE_NAME}
      </h1>
      <p className="mt-4 font-body text-lg" style={{ color: "var(--text-secondary)" }}>
        {SITE_TAGLINE}
      </p>

      <ul className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {(categories ?? []).map((cat) => (
          <li key={cat.slug}>
            <Link
              href={`/${cat.slug}`}
              className="block h-full p-6 text-left transition-all"
              style={{
                background: "var(--bg-surface)",
                border: "1px solid var(--border-subtle)",
                borderRadius: "var(--radius-lg)",
              }}
            >
              <span className="font-display text-2xl block mb-2">{cat.name}</span>
              <span
                className="font-body text-sm"
                style={{ color: "var(--text-secondary)" }}
              >
                {cat.description_md}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

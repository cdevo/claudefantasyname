import type { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { loadDraft } from "@/lib/draft-preview";
import { getNamesForEntity } from "@/lib/name-composition";
import { ADMIN_COOKIE, verifySessionToken } from "@/lib/admin-session";
import { GeneratorWidget } from "@/components/generator/GeneratorWidget";
import { Guide } from "@/components/guide/Guide";
import type { EntityRow } from "@/lib/queries";

// Preview (operations §1.4): prose from the local draft file, components live
// from Supabase (approved + pending), service role server-side. Admin-cookie
// guarded — it renders unpublished content. Category-scoped so the same slug
// can exist in more than one tradition (e.g. tolkien/dwarf vs dnd/dwarf).
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Preview",
  robots: { index: false, follow: false },
};

export default async function PreviewPage({
  params,
}: {
  params: Promise<{ category: string; slug: string }>;
}) {
  const cookieStore = await cookies();
  if (!verifySessionToken(cookieStore.get(ADMIN_COOKIE)?.value)) {
    redirect("/admin/login");
  }

  const { category: categorySlug, slug } = await params;
  const preview = await loadDraft(categorySlug, slug);
  if (!preview) notFound();

  const supabase = createAdminClient();
  const { data: category } = await supabase
    .from("categories")
    .select("id")
    .eq("slug", categorySlug)
    .maybeSingle();

  const { data: dbEntity } = category
    ? await supabase
        .from("entities")
        .select("id, naming_pattern, publish_status")
        .eq("slug", slug)
        .eq("category_id", category.id)
        .maybeSingle()
    : { data: null };

  const initial = dbEntity
    ? await getNamesForEntity(
        supabase,
        { id: dbEntity.id, naming_pattern: preview.entity.naming_pattern },
        { count: 12, statuses: ["approved", "pending"] },
      )
    : null;

  let childCount = 0;
  if (dbEntity) {
    const { count } = await supabase
      .from("name_components")
      .select("id", { count: "exact", head: true })
      .eq("entity_id", dbEntity.id)
      .eq("component_type", "child")
      .in("status", ["approved", "pending"]);
    childCount = count ?? 0;
  }

  const title = preview.entity.display_name ?? preview.entity.name;

  return (
    <div className="pb-16">
      <div
        className="px-6 py-2 text-center font-ui text-xs tracking-wider uppercase"
        style={{ background: "var(--accent-magenta)", color: "var(--text-on-accent)" }}
      >
        Preview · prose from content/drafts/{preview.categorySlug}/{slug}.md ·
        components live from Supabase (approved + pending) · entity status:{" "}
        {dbEntity?.publish_status ?? "not in database"}
      </div>

      <header className="mx-auto max-w-5xl px-6 pt-10 pb-6">
        <h1
          className="font-display text-4xl md:text-5xl"
          style={{ textShadow: "var(--glow-cyan-soft)" }}
        >
          {title} Name Generator
        </h1>
      </header>

      <div className="mx-auto max-w-5xl px-6">
        {dbEntity && initial ? (
          <GeneratorWidget
            entity={{
              id: dbEntity.id,
              slug,
              categorySlug: preview.categorySlug,
              supportsGender: preview.entity.supports_gender ?? true,
              genderOptions: preview.entity.gender_options ?? [],
              lengthOptions: preview.entity.length_options ?? [],
              childCount,
            }}
            initialNames={initial.names}
            initialReason={"reason" in initial ? (initial.reason as string) : undefined}
          />
        ) : (
          <p
            className="p-8 text-center font-body"
            style={{
              color: "var(--text-secondary)",
              background: "var(--bg-surface)",
              borderRadius: "var(--radius-lg)",
            }}
          >
            No entity row in Supabase yet — the generator preview activates
            after the agent (or a manual insert) creates components.
          </p>
        )}
      </div>

      <div className="mt-16">
        <Guide entity={preview.entity as EntityRow} />
      </div>
    </div>
  );
}

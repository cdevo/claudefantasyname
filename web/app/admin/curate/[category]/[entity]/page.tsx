import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  CurationBoard,
  type AdminComponent,
} from "@/components/admin/CurationBoard";

// /admin/curate/[category]/[entity] — the throughput tool (operations §2).
// Category-scoped so the same slug can exist in more than one tradition.
// Server component loads the entity + ALL its components via the service role;
// the board (client) does the keyboard-speed review.

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Curate",
  robots: { index: false, follow: false },
};

const PAGE = 1000;

export default async function CuratePage({
  params,
}: {
  params: Promise<{ category: string; entity: string }>;
}) {
  const { category: categorySlug, entity: slug } = await params;
  const supabase = createAdminClient();

  const { data: category } = await supabase
    .from("categories")
    .select("id")
    .eq("slug", categorySlug)
    .maybeSingle();
  if (!category) notFound();

  const { data: entity } = await supabase
    .from("entities")
    .select("id, slug, name, display_name, naming_pattern, publish_status")
    .eq("slug", slug)
    .eq("category_id", category.id)
    .single();
  if (!entity) notFound();

  const components: AdminComponent[] = [];
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await supabase
      .from("name_components")
      .select(
        "id, component_type, value, gender, length_bucket, pronunciation, meaning, status, rejection_reason, judge_verdict, judge_reason, reviewed_at",
      )
      .eq("entity_id", entity.id)
      .order("component_type")
      .order("created_at")
      .order("id")
      .range(from, from + PAGE - 1);
    if (error) throw error;
    components.push(...((data ?? []) as AdminComponent[]));
    if (!data || data.length < PAGE) break;
  }

  return (
    <CurationBoard
      entity={{
        slug: entity.slug,
        name: entity.display_name ?? entity.name,
        naming_pattern: entity.naming_pattern,
        publish_status: entity.publish_status,
      }}
      initialComponents={components}
    />
  );
}

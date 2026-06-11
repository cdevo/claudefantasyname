import type { MetadataRoute } from "next";
import { createPublicClient } from "@/lib/supabase/public";
import { SITE_URL } from "@/lib/site";

// Auto-generated from published entities (PRD §7). The anon client only
// sees published rows, so drafts can never leak into the sitemap.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const supabase = createPublicClient();

  const [{ data: categories }, { data: entities }] = await Promise.all([
    supabase.from("categories").select("slug, updated_at"),
    supabase
      .from("entities")
      .select("slug, updated_at, categories(slug)")
      .order("updated_at", { ascending: false }),
  ]);

  return [
    { url: SITE_URL, changeFrequency: "weekly", priority: 1 },
    ...(categories ?? []).map((c) => ({
      url: `${SITE_URL}/${c.slug}`,
      lastModified: c.updated_at ? new Date(c.updated_at) : undefined,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...(entities ?? []).flatMap((e) => {
      const cat = e.categories as unknown as { slug: string } | null;
      if (!cat) return [];
      return [
        {
          url: `${SITE_URL}/${cat.slug}/${e.slug}`,
          lastModified: e.updated_at ? new Date(e.updated_at) : undefined,
          changeFrequency: "weekly" as const,
          priority: 0.9,
        },
      ];
    }),
  ];
}

import { createPublicClient } from "@/lib/supabase/public";
import { NavBar, type NavCategory } from "./NavBar";

// Persistent top nav (home-page-spec §2). Server component: fetches the
// category → top-entities map once; interactivity lives in NavBar.
export async function Header() {
  const supabase = createPublicClient();

  const [{ data: categories }, { data: entities }] = await Promise.all([
    supabase
      .from("categories")
      .select("id, slug, name, display_order")
      .order("display_order"),
    supabase
      .from("entities")
      .select("slug, name, display_name, category_id, display_order")
      .order("display_order"),
  ]);

  const navCategories: NavCategory[] = (categories ?? []).map((c) => ({
    slug: c.slug,
    name: c.name,
    entities: (entities ?? [])
      .filter((e) => e.category_id === c.id)
      .slice(0, 5)
      .map((e) => ({
        slug: e.slug,
        name: e.display_name ?? e.name,
        categorySlug: c.slug,
      })),
  }));

  const searchIndex = (entities ?? []).map((e) => {
    const cat = (categories ?? []).find((c) => c.id === e.category_id);
    return {
      slug: e.slug,
      name: e.display_name ?? e.name,
      categorySlug: cat?.slug ?? "",
      categoryName: cat?.name ?? "",
    };
  });

  return <NavBar categories={navCategories} searchIndex={searchIndex} />;
}

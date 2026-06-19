import type { Metadata } from "next";
import Link from "next/link";
import { createAdminClient } from "@/lib/supabase/admin";
import { parsePattern, type ComponentType } from "@/lib/name-composition";

// /admin — curation dashboard (operations §2). All entities, any
// publish_status, with per-type pending/approved/rejected counts and floor
// indicators (30 per pattern type, 20 for the child toggle).

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

const TYPE_ORDER: ComponentType[] = [
  "given",
  "family",
  "clan",
  "epithet",
  "title",
  "child",
];

const PAGE = 1000;

interface StatusCounts {
  pending: number;
  approved: number;
  rejected: number;
}

type EntityCounts = Partial<Record<ComponentType, StatusCounts>>;

async function loadCounts(): Promise<Map<string, EntityCounts>> {
  const supabase = createAdminClient();
  const counts = new Map<string, EntityCounts>();

  // Paginate past PostgREST's row cap; component pools run to thousands.
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await supabase
      .from("name_components")
      .select("entity_id, component_type, status")
      .order("id")
      .range(from, from + PAGE - 1);
    if (error) throw error;

    for (const row of data ?? []) {
      const entity = counts.get(row.entity_id) ?? {};
      const type = row.component_type as ComponentType;
      const c = entity[type] ?? { pending: 0, approved: 0, rejected: 0 };
      c[row.status as keyof StatusCounts]++;
      entity[type] = c;
      counts.set(row.entity_id, entity);
    }
    if (!data || data.length < PAGE) break;
  }
  return counts;
}

function floorFor(type: ComponentType): number {
  return type === "child" ? 20 : 30;
}

export default async function AdminDashboardPage() {
  const supabase = createAdminClient();
  const [{ data: entities, error }, counts] = await Promise.all([
    supabase
      .from("entities")
      .select("id, slug, name, display_name, naming_pattern, publish_status, categories(slug)")
      .order("name"),
    loadCounts(),
  ]);
  if (error) throw error;

  return (
    <div className="mx-auto max-w-5xl px-6 py-10">
      <h1 className="font-display text-4xl">Curation desk</h1>
      <p className="mt-2 font-body" style={{ color: "var(--text-secondary)" }}>
        Floors: 30 approved per pattern type, 20 for the child toggle.
      </p>

      <ul className="mt-8 space-y-3">
        {(entities ?? []).map((entity) => {
          const patternTypes = new Set(
            parsePattern(entity.naming_pattern ?? "").map((s) => s.type),
          );
          const entityCounts = counts.get(entity.id) ?? {};
          // Show pattern types plus anything that actually has components.
          const types = TYPE_ORDER.filter(
            (t) => patternTypes.has(t) || entityCounts[t],
          );
          const cat = entity.categories as unknown as { slug: string } | null;

          return (
            <li key={entity.id}>
              <Link
                href={`/admin/curate/${cat?.slug}/${entity.slug}`}
                className="block px-5 py-4"
                style={{
                  background: "var(--bg-surface)",
                  border: "1px solid var(--border-subtle)",
                  borderRadius: "var(--radius-lg)",
                  color: "var(--text-primary)",
                }}
              >
                <span className="flex items-baseline gap-3">
                  <span className="font-display text-2xl">
                    {entity.display_name ?? entity.name}
                  </span>
                  <span
                    className="font-ui text-xs uppercase tracking-wider"
                    style={{
                      color:
                        entity.publish_status === "published"
                          ? "var(--success)"
                          : "var(--text-muted)",
                    }}
                  >
                    {entity.publish_status}
                  </span>
                </span>

                <span className="mt-2 flex flex-wrap gap-x-6 gap-y-1">
                  {types.length === 0 && (
                    <span
                      className="font-ui text-sm"
                      style={{ color: "var(--text-muted)" }}
                    >
                      no components yet
                    </span>
                  )}
                  {types.map((type) => {
                    const c = entityCounts[type] ?? {
                      pending: 0,
                      approved: 0,
                      rejected: 0,
                    };
                    const floor = floorFor(type);
                    const met = c.approved >= floor;
                    return (
                      <span key={type} className="font-ui text-sm">
                        <span style={{ color: "var(--text-secondary)" }}>
                          {type}{" "}
                        </span>
                        <span style={{ color: "var(--warning)" }}>
                          {c.pending}
                        </span>
                        <span style={{ color: "var(--text-muted)" }}> / </span>
                        <span style={{ color: "var(--success)" }}>
                          {c.approved}
                        </span>
                        <span style={{ color: "var(--text-muted)" }}> / </span>
                        <span style={{ color: "var(--error)" }}>
                          {c.rejected}
                        </span>{" "}
                        <span
                          style={{
                            color: met ? "var(--success)" : "var(--error)",
                          }}
                        >
                          {met ? "✓" : "✗"} {c.approved}/{floor}
                        </span>
                      </span>
                    );
                  })}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>

      {(entities ?? []).length === 0 && (
        <p className="mt-8 font-body" style={{ color: "var(--text-muted)" }}>
          No entities yet — run the agent first.
        </p>
      )}
    </div>
  );
}

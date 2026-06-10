import { NextRequest } from "next/server";
import { createPublicClient } from "@/lib/supabase/public";
import {
  getNamesForEntity,
  type ComponentType,
  type ComposeOptions,
} from "@/lib/name-composition";

// GET /api/names/[entity_id] — the public composition endpoint
// (composition-spec §1). Anon key under RLS: even a query bug cannot leak
// pending/rejected components or unpublished entities.

const LOCKABLE: ComponentType[] = [
  "given",
  "family",
  "clan",
  "epithet",
  "title",
  "child",
];

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ entity_id: string }> },
) {
  const { entity_id } = await params;
  const search = request.nextUrl.searchParams;

  const count = Math.min(
    Math.max(parseInt(search.get("count") ?? "12", 10) || 12, 1),
    24,
  );

  const locks: ComposeOptions["locks"] = {};
  for (const type of LOCKABLE) {
    const id = search.get(`lock_${type}`);
    if (id) locks[type] = id;
  }

  const supabase = createPublicClient();
  const { data: entity } = await supabase
    .from("entities")
    .select("id, naming_pattern, gender_options")
    .eq("id", entity_id)
    .single();

  if (!entity) {
    return Response.json(
      { error: "not_found" },
      { status: 404, headers: { "Cache-Control": "no-store" } },
    );
  }

  const gender = search.get("gender") ?? "any";
  const allowedGenders: string[] = Array.isArray(entity.gender_options)
    ? entity.gender_options
    : [];

  const result = await getNamesForEntity(supabase, entity, {
    count,
    gender: allowedGenders.includes(gender) ? gender : "any",
    length: search.get("length") ?? "any",
    mode: search.get("mode") === "child" ? "child" : "default",
    locks,
  });

  return Response.json(result, {
    headers: { "Cache-Control": "no-store" },
  });
}

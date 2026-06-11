import { NextRequest } from "next/server";
import { revalidatePath } from "next/cache";

// Secured on-demand revalidation (operations §8). The publish script calls
// this with the shared secret after publish_entity succeeds.
// Body: { "paths": ["/dnd/elf", "/dnd"] } — home is always revalidated too.

export async function POST(request: NextRequest) {
  const secret = request.headers.get("x-revalidate-secret");
  if (!secret || secret !== process.env.REVALIDATE_SECRET) {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }

  let paths: string[] = [];
  try {
    const body = (await request.json()) as { paths?: string[] };
    paths = Array.isArray(body.paths) ? body.paths : [];
  } catch {
    return Response.json({ error: "invalid_body" }, { status: 400 });
  }

  const revalidated = new Set<string>(["/"]);
  for (const p of paths) {
    if (typeof p === "string" && p.startsWith("/")) revalidated.add(p);
  }
  for (const p of revalidated) revalidatePath(p);

  return Response.json({ revalidated: [...revalidated], now: Date.now() });
}

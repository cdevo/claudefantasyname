import { NextResponse, type NextRequest } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { ADMIN_COOKIE, verifySessionToken } from "@/lib/admin-session";

// POST /api/admin/components — the only client→server write path for the
// curation UI (operations §2). Verifies the admin cookie itself (defense in
// depth behind proxy.ts) and writes via the service-role client.

const STATUSES = ["pending", "approved", "rejected"] as const;
type Status = (typeof STATUSES)[number];

const EDITABLE_FIELDS = ["pronunciation", "meaning"] as const;

const COLUMNS =
  "id, entity_id, component_type, value, gender, length_bucket, pronunciation, meaning, status, rejection_reason, judge_verdict, judge_reason, reviewed_at";

const MAX_IDS = 500;
const MAX_TEXT = 500;

interface StatusUpdate {
  status: Status;
  rejection_reason: string | null;
  reviewed_at: string | null;
}

function isStatus(v: unknown): v is Status {
  return typeof v === "string" && (STATUSES as readonly string[]).includes(v);
}

function isIdArray(v: unknown): v is string[] {
  return (
    Array.isArray(v) &&
    v.length > 0 &&
    v.length <= MAX_IDS &&
    v.every((id) => typeof id === "string" && id.length > 0)
  );
}

function statusUpdate(status: Status, reason: unknown): StatusUpdate | null {
  if (reason !== undefined && reason !== null && typeof reason !== "string") {
    return null;
  }
  if (typeof reason === "string" && reason.length > MAX_TEXT) return null;
  return {
    status,
    // A reason only makes sense on a reject; approving/un-reviewing clears it.
    rejection_reason:
      status === "rejected" && typeof reason === "string" ? reason : null,
    // Status flips set reviewed_at; returning to pending un-reviews (undo).
    reviewed_at: status === "pending" ? null : new Date().toISOString(),
  };
}

export async function POST(request: NextRequest) {
  if (!verifySessionToken(request.cookies.get(ADMIN_COOKIE)?.value)) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }
  if (typeof body !== "object" || body === null) {
    return NextResponse.json({ error: "invalid_body" }, { status: 400 });
  }
  const b = body as Record<string, unknown>;
  const supabase = createAdminClient();

  if (b.action === "set_status" || b.action === "bulk_status") {
    const ids =
      b.action === "set_status"
        ? typeof b.id === "string" && b.id.length > 0
          ? [b.id]
          : null
        : isIdArray(b.ids)
          ? b.ids
          : null;
    if (!ids || !isStatus(b.status)) {
      return NextResponse.json({ error: "invalid_input" }, { status: 400 });
    }
    const update = statusUpdate(b.status, b.rejection_reason);
    if (!update) {
      return NextResponse.json({ error: "invalid_input" }, { status: 400 });
    }

    const { data, error } = await supabase
      .from("name_components")
      .update(update)
      .in("id", ids)
      .select(COLUMNS);
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.json({ rows: data ?? [] });
  }

  if (b.action === "update_fields") {
    if (
      typeof b.id !== "string" ||
      b.id.length === 0 ||
      typeof b.fields !== "object" ||
      b.fields === null
    ) {
      return NextResponse.json({ error: "invalid_input" }, { status: 400 });
    }
    const fields = b.fields as Record<string, unknown>;
    const update: Partial<Record<(typeof EDITABLE_FIELDS)[number], string | null>> =
      {};
    for (const [key, value] of Object.entries(fields)) {
      if (!(EDITABLE_FIELDS as readonly string[]).includes(key)) {
        return NextResponse.json({ error: "unknown_field" }, { status: 400 });
      }
      if (value !== null && typeof value !== "string") {
        return NextResponse.json({ error: "invalid_input" }, { status: 400 });
      }
      if (typeof value === "string" && value.length > MAX_TEXT) {
        return NextResponse.json({ error: "invalid_input" }, { status: 400 });
      }
      update[key as (typeof EDITABLE_FIELDS)[number]] = value;
    }
    if (Object.keys(update).length === 0) {
      return NextResponse.json({ error: "invalid_input" }, { status: 400 });
    }

    const { data, error } = await supabase
      .from("name_components")
      .update(update)
      .eq("id", b.id)
      .select(COLUMNS);
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.json({ rows: data ?? [] });
  }

  return NextResponse.json({ error: "unknown_action" }, { status: 400 });
}

// Publish gates (operations.md §3, publish-script.md §3-4). Pure logic,
// shared by the CLI and the test suite.

export const TYPE_FLOOR = 30; // approved per required pattern type
export const CHILD_FLOOR = 20; // gates the child-mode toggle, not the publish

export interface FloorCheck {
  ok: boolean;
  failures: { type: string; approved: number; floor: number }[];
  childModeOffered: boolean;
  childWarning: string | null;
}

export function checkFloors(
  approvedByType: Record<string, number>,
  required: string[],
): FloorCheck {
  const failures = required
    .map((type) => ({ type, approved: approvedByType[type] ?? 0, floor: TYPE_FLOOR }))
    .filter((f) => f.approved < f.floor);

  const childCount = approvedByType.child ?? 0;
  const childModeOffered = childCount >= CHILD_FLOOR;
  const childWarning =
    childCount > 0 && !childModeOffered
      ? `child: ${childCount} approved (toggle needs ${CHILD_FLOOR}; child mode will stay hidden)`
      : null;

  return { ok: failures.length === 0, failures, childModeOffered, childWarning };
}

const STALENESS_MS = 24 * 60 * 60 * 1000;

// Entity exists and is >24h old → require --force (publish-script.md §3).
export function needsForce(
  existingUpdatedAt: string | null | undefined,
  force: boolean,
  now: number = Date.now(),
): boolean {
  if (!existingUpdatedAt || force) return false;
  return now - new Date(existingUpdatedAt).getTime() > STALENESS_MS;
}

const TRANSIENT_CODES = ["40001", "40P01", "ECONNRESET", "ETIMEDOUT", "ECONNREFUSED", "fetch failed"];

export function isTransientError(err: unknown): boolean {
  const e = err as { code?: string; message?: string };
  return TRANSIENT_CODES.some(
    (code) => e?.code === code || e?.message?.includes(code),
  );
}

export const RETRY_BACKOFF_MS = [500, 1500, 4500];

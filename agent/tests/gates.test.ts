import { describe, expect, it } from "vitest";
import { checkFloors, isTransientError, needsForce } from "../src/gates.js";

describe("checkFloors", () => {
  it("passes when every required type meets 30", () => {
    const result = checkFloors({ given: 44, family: 46 }, ["given", "family"]);
    expect(result.ok).toBe(true);
    expect(result.failures).toEqual([]);
  });

  it("names the failing type with its actual count", () => {
    const result = checkFloors({ given: 44, family: 22 }, ["given", "family"]);
    expect(result.ok).toBe(false);
    expect(result.failures).toEqual([{ type: "family", approved: 22, floor: 30 }]);
  });

  it("treats a missing type as zero", () => {
    const result = checkFloors({}, ["given"]);
    expect(result.failures[0]).toEqual({ type: "given", approved: 0, floor: 30 });
  });

  it("child gates the toggle, not the publish", () => {
    const low = checkFloors({ given: 44, child: 5 }, ["given"]);
    expect(low.ok).toBe(true);
    expect(low.childModeOffered).toBe(false);
    expect(low.childWarning).toMatch(/child mode will stay hidden/);

    const enough = checkFloors({ given: 44, child: 22 }, ["given"]);
    expect(enough.childModeOffered).toBe(true);
    expect(enough.childWarning).toBeNull();
  });
});

describe("needsForce", () => {
  const now = Date.parse("2026-06-11T12:00:00Z");

  it("new entity never needs force", () => {
    expect(needsForce(null, false, now)).toBe(false);
  });

  it("fresh update (<24h) does not need force", () => {
    expect(needsForce("2026-06-11T01:00:00Z", false, now)).toBe(false);
  });

  it("stale row (>24h) needs force, and --force satisfies it", () => {
    expect(needsForce("2026-06-05T12:00:00Z", false, now)).toBe(true);
    expect(needsForce("2026-06-05T12:00:00Z", true, now)).toBe(false);
  });
});

describe("isTransientError", () => {
  it("retries deadlocks, serialization failures, network", () => {
    expect(isTransientError({ code: "40P01" })).toBe(true);
    expect(isTransientError({ code: "40001" })).toBe(true);
    expect(isTransientError({ message: "fetch failed" })).toBe(true);
    expect(isTransientError({ message: "ECONNRESET while writing" })).toBe(true);
  });

  it("does not retry terminal errors", () => {
    expect(isTransientError({ code: "23503", message: "foreign key violation" })).toBe(false);
    expect(isTransientError({ message: "new row violates row-level security" })).toBe(false);
  });
});

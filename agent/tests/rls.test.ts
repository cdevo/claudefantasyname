import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { anonClient, serviceClient } from "../src/db.js";

// PRD launch criterion 6 / kickoff Step 3.5: prove the anon key cannot read
// pending/rejected components or unpublished entities. Integration test
// against the live project; plants its own rows and cleans them up.

const SLUG = "rls-test-entity";
const service = serviceClient();
const anon = anonClient();
let entityId: string;

beforeAll(async () => {
  const { data: cat } = await service
    .from("categories")
    .select("id")
    .eq("slug", "generic-fantasy")
    .single();
  const { data: ent, error } = await service
    .from("entities")
    .insert({
      slug: SLUG,
      category_id: cat!.id,
      name: "RLS Test",
      publish_status: "review", // NOT published
      naming_pattern: "{given}",
    })
    .select("id")
    .single();
  if (error) throw error;
  entityId = ent.id;

  await service.from("name_components").insert([
    { entity_id: entityId, component_type: "given", value: "RlsPending", status: "pending" },
    { entity_id: entityId, component_type: "given", value: "RlsRejected", status: "rejected" },
    { entity_id: entityId, component_type: "given", value: "RlsApproved", status: "approved" },
  ]);
});

afterAll(async () => {
  await service.from("entities").delete().eq("id", entityId);
});

describe("row level security (anon key)", () => {
  it("cannot see unpublished entities", async () => {
    const { data } = await anon.from("entities").select("slug").eq("slug", SLUG);
    expect(data).toEqual([]);
  });

  it("cannot see pending or rejected components", async () => {
    const { data } = await anon
      .from("name_components")
      .select("value, status")
      .eq("entity_id", entityId);
    // Even the approved one is invisible: its entity is not published.
    expect(data).toEqual([]);
  });

  it("cannot write components", async () => {
    const { error } = await anon.from("name_components").insert({
      entity_id: entityId,
      component_type: "given",
      value: "AnonSneak",
      status: "approved",
    });
    expect(error).not.toBeNull();
  });

  it("cannot call publish_entity via RPC", async () => {
    const { error } = await anon.rpc("publish_entity", {
      p_entity_data: { slug: "anon-hack", name: "x" },
      p_relationships: [],
    });
    expect(error).not.toBeNull();
  });

  it("service role sees everything (sanity check)", async () => {
    const { data } = await service
      .from("name_components")
      .select("value")
      .eq("entity_id", entityId);
    expect(data?.length).toBe(3);
  });
});

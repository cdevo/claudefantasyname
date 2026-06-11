import { describe, expect, it } from "vitest";
import { readFile } from "node:fs/promises";
import path from "node:path";
import {
  buildEntityData,
  buildRelationships,
  parseDraft,
  requiredTypes,
} from "../src/draft.js";
import { DRAFTS_DIR } from "../src/env.js";

const VALID = `---
slug: test-entity
category_slug: dnd
name: Test Entity
naming_pattern: "{given} {family}"
supports_gender: true
gender_options: ["male", "female"]
supports_lineage: true
lineage_label: Family Name
sources:
  - url: https://example.com
    title: Example
relationships:
  - to_entity_slug_proposed: other
    relationship: related_to
---

## intro_md

Some intro prose.

## lore_md

Some lore.
`;

describe("parseDraft", () => {
  it("accepts a valid draft", () => {
    const { draft, errors } = parseDraft(VALID, path.join("dnd", "test-entity.md"));
    expect(errors).toEqual([]);
    expect(draft?.sections.intro_md).toBe("Some intro prose.");
    expect(draft?.sections.lore_md).toBe("Some lore.");
  });

  it("fails on malformed YAML with a parse error", () => {
    const { draft, errors } = parseDraft("---\nslug: [unclosed\n---\nbody");
    expect(draft).toBeNull();
    expect(errors[0]).toMatch(/Malformed YAML/);
  });

  it("names missing required fields", () => {
    const { errors } = parseDraft(`---\nslug: x\n---\n## intro_md\n\nhi\n`);
    expect(errors.join()).toMatch(/category_slug/);
    expect(errors.join()).toMatch(/"name"/);
    expect(errors.join()).toMatch(/naming_pattern/);
  });

  it("checks slug/filename and category/folder coherence", () => {
    const { errors } = parseDraft(VALID, path.join("tolkien", "wrong-name.md"));
    expect(errors.join()).toMatch(/does not match filename/);
    expect(errors.join()).toMatch(/does not match folder/);
  });

  it("rejects unknown, duplicate, and empty sections", () => {
    const body = `---
slug: x
category_slug: c
name: X
naming_pattern: "{given}"
---

## intro_md

hi

## intro_md

again

## not_a_section

text

## lore_md
`;
    const { errors } = parseDraft(body);
    expect(errors.join()).toMatch(/Duplicate section/);
    expect(errors.join()).toMatch(/Unknown section/);
    expect(errors.join()).toMatch(/empty/);
  });

  it("rejects gender/config incoherence and bad pattern types", () => {
    const fm = `---
slug: x
category_slug: c
name: X
naming_pattern: "{given} {surname}"
supports_gender: true
gender_options: []
supports_lineage: true
---

## intro_md

hi
`;
    const { errors } = parseDraft(fm);
    expect(errors.join()).toMatch(/gender_options is empty/);
    expect(errors.join()).toMatch(/invalid component type "surname"/);
    expect(errors.join()).toMatch(/lineage_label/);
  });

  it("validates source and relationship shapes", () => {
    const fm = `---
slug: x
category_slug: c
name: X
naming_pattern: "{given}"
sources:
  - url: https://example.com
relationships:
  - to_entity_slug_proposed: y
    relationship: married_to
---

## intro_md

hi
`;
    const { errors } = parseDraft(fm);
    expect(errors.join()).toMatch(/sources\[0\]/);
    expect(errors.join()).toMatch(/invalid relationship/);
  });
});

describe("requiredTypes", () => {
  it("excludes optional slots from the floor", () => {
    expect(requiredTypes("{given} {family} {epithet?}")).toEqual(["given", "family"]);
  });
});

describe("buildEntityData / buildRelationships", () => {
  it("maps frontmatter and sections with defaults", () => {
    const { draft } = parseDraft(VALID);
    const data = buildEntityData(draft!, "cat-id");
    expect(data.slug).toBe("test-entity");
    expect(data.category_id).toBe("cat-id");
    expect(data.generation_mode).toBe("invented"); // default
    expect(data.intro_md).toBe("Some intro prose.");
    expect(data.gender_notes_md).toBeNull(); // absent section → null
    const rels = buildRelationships(draft!);
    expect(rels).toEqual([
      {
        to_entity_slug_proposed: "other",
        relationship: "related_to",
        notes: null,
        surfaced_by: "agent",
        status: "proposed",
      },
    ]);
  });
});

describe("the real elf draft", () => {
  it("parses cleanly from disk", async () => {
    const file = path.join(DRAFTS_DIR, "dnd", "elf.md");
    const raw = await readFile(file, "utf8");
    const { draft, errors } = parseDraft(raw, file);
    expect(errors).toEqual([]);
    expect(Object.keys(draft!.sections).length).toBeGreaterThanOrEqual(10);
  });
});

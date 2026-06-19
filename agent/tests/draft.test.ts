import { describe, expect, it } from "vitest";
import { readFile } from "node:fs/promises";
import path from "node:path";
import {
  buildEntityData,
  buildRelationships,
  parseDraft,
  parseSections,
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

# Test Entity Name Guide

A short lede that opens the article.

## The Lore

Some lore.

### A subsection

More lore detail.
`;

describe("parseSections", () => {
  it("captures a headingless lede, strips the leading H1, splits on H2 only", () => {
    const sections = parseSections(
      "# Title\n\nLede prose.\n\n## First\n\nbody\n\n### Sub\n\nmore\n",
    );
    expect(sections[0]).toEqual({ heading: null, body_md: "Lede prose." });
    expect(sections[1].heading).toBe("First");
    // "### Sub" stays inside the section body — not a new section.
    expect(sections[1].body_md).toContain("### Sub");
    expect(sections).toHaveLength(2);
  });

  it("reports an empty H2 section", () => {
    const errors: string[] = [];
    parseSections("Lede.\n\n## Empty\n\n## Real\n\nbody\n", errors);
    expect(errors.join()).toMatch(/Section "## Empty" is present but empty/);
  });
});

describe("parseDraft", () => {
  it("accepts a valid draft", () => {
    const { draft, errors } = parseDraft(VALID, path.join("dnd", "test-entity.md"));
    expect(errors).toEqual([]);
    expect(draft?.sections[0]).toEqual({
      heading: null,
      body_md: "A short lede that opens the article.",
    });
    expect(draft?.sections[1].heading).toBe("The Lore");
    expect(draft?.sections[1].body_md).toContain("### A subsection");
  });

  it("fails on malformed YAML with a parse error", () => {
    const { draft, errors } = parseDraft("---\nslug: [unclosed\n---\nbody");
    expect(draft).toBeNull();
    expect(errors[0]).toMatch(/Malformed YAML/);
  });

  it("names missing required fields", () => {
    const { errors } = parseDraft(`---\nslug: x\n---\n## Intro\n\nhi\n`);
    expect(errors.join()).toMatch(/category_slug/);
    expect(errors.join()).toMatch(/"name"/);
    expect(errors.join()).toMatch(/naming_pattern/);
  });

  it("checks slug/filename and category/folder coherence", () => {
    const { errors } = parseDraft(VALID, path.join("tolkien", "wrong-name.md"));
    expect(errors.join()).toMatch(/does not match filename/);
    expect(errors.join()).toMatch(/does not match folder/);
  });

  it("flags an empty section and a body with no sections", () => {
    const body = `---
slug: x
category_slug: c
name: X
naming_pattern: "{given}"
---

## Intro

hi

## Empty
`;
    const { errors } = parseDraft(body);
    expect(errors.join()).toMatch(/Section "## Empty" is present but empty/);

    const noSections = parseDraft(
      `---\nslug: x\ncategory_slug: c\nname: X\nnaming_pattern: "{given}"\n---\n`,
    );
    expect(noSections.errors.join()).toMatch(/no sections/);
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

## Intro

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

## Intro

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
    expect(data.sections).toEqual(draft!.sections);
    expect((data.sections as { heading: string | null }[])[0].heading).toBeNull();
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
    expect(draft!.sections.length).toBeGreaterThanOrEqual(8);
  });
});

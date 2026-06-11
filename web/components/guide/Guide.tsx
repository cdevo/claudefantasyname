import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { EntityRow } from "@/lib/queries";
import { TableOfContents } from "./TableOfContents";

// The guide (pages-and-generator-spec §5): populated *_md sections in
// canonical order, human-readable headings, anchored for deep links,
// ~70ch reading column with the ToC sidebar beside it on desktop.

const SECTIONS: { key: keyof EntityRow; label: string }[] = [
  { key: "intro_md", label: "Introduction" },
  { key: "lore_md", label: "Lore" },
  { key: "naming_conventions_md", label: "Naming Conventions" },
  { key: "gender_notes_md", label: "Gender Notes" },
  { key: "lineage_structure_md", label: "Lineage Structure" },
  { key: "epithet_traditions_md", label: "Epithet Traditions" },
  { key: "subfaction_notes_md", label: "Sub-Traditions" },
  { key: "dos_and_donts_md", label: "Dos and Don'ts" },
  { key: "fun_facts_md", label: "Fun Facts" },
  { key: "cultural_context_md", label: "Cultural Context" },
  { key: "famous_examples_md", label: "Famous Examples" },
  { key: "inspiration_sources_md", label: "Inspiration Sources" },
];

function anchorId(label: string): string {
  return label.toLowerCase().replace(/[^a-z0-9]+/g, "-");
}

export function guideSections(entity: EntityRow) {
  return SECTIONS.filter((s) => {
    const v = entity[s.key];
    return typeof v === "string" && v.trim().length > 0;
  }).map((s) => ({
    id: anchorId(s.label),
    label: s.label,
    markdown: entity[s.key] as string,
  }));
}

export function Guide({ entity }: { entity: EntityRow }) {
  const sections = guideSections(entity);
  if (sections.length === 0) return null;

  return (
    <div className="mx-auto flex max-w-5xl gap-10 px-6">
      <TableOfContents
        sections={sections.map(({ id, label }) => ({ id, label }))}
      />

      <article
        className="guide-content min-w-0 flex-1"
        style={{
          fontFamily: "var(--font-body)",
          lineHeight: "var(--leading-relaxed)",
          maxWidth: "70ch",
        }}
      >
        {sections.map((section) => (
          <section key={section.id} className="mb-12">
            <h2
              id={section.id}
              className="mb-4 scroll-mt-24 font-display text-3xl"
            >
              {section.label}
            </h2>
            <div className="prose-night space-y-4">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {section.markdown}
              </ReactMarkdown>
            </div>
          </section>
        ))}
      </article>
    </div>
  );
}

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { EntityRow } from "@/lib/queries";
import { TableOfContents } from "./TableOfContents";

// The guide (pages-and-generator-spec §5): a flexible, ordered list of sections
// (entity.sections), each a human heading + markdown body. The first element may
// be a headingless lede (rendered above the first heading, excluded from the
// ToC). Anchors are slugified headings, de-duped so deep links stay unique.

export interface GuideSection {
  id: string; // anchor; empty for the lede
  heading: string | null;
  markdown: string;
}

function anchorId(label: string): string {
  return label.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export function guideSections(entity: EntityRow): GuideSection[] {
  const raw = Array.isArray(entity.sections) ? entity.sections : [];
  const used = new Set<string>();
  return raw
    .filter((s) => typeof s?.body_md === "string" && s.body_md.trim().length > 0)
    .map((s) => {
      let id = "";
      if (s.heading) {
        const base = anchorId(s.heading) || "section";
        id = base;
        for (let n = 2; used.has(id); n++) id = `${base}-${n}`;
        used.add(id);
      }
      return { id, heading: s.heading ?? null, markdown: s.body_md };
    });
}

export function Guide({ entity }: { entity: EntityRow }) {
  const sections = guideSections(entity);
  if (sections.length === 0) return null;

  const toc = sections
    .filter((s) => s.heading)
    .map((s) => ({ id: s.id, label: s.heading as string }));

  return (
    <div className="mx-auto flex max-w-5xl gap-10 px-6">
      <TableOfContents sections={toc} />

      <article
        className="guide-content min-w-0 flex-1"
        style={{
          fontFamily: "var(--font-body)",
          lineHeight: "var(--leading-relaxed)",
          maxWidth: "70ch",
        }}
      >
        {sections.map((section, i) => (
          <section key={section.id || `lede-${i}`} className="mb-12">
            {section.heading && (
              <h2
                id={section.id}
                className="mb-4 scroll-mt-24 font-display text-3xl"
              >
                {section.heading}
              </h2>
            )}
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

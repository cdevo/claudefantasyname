"use client";

import { useEffect, useState } from "react";

// Desktop: sticky sidebar with scroll-spy (the "ribbon bookmark" — a cyan
// thread marks the current section). Mobile: a jump-to-section dropdown.
// Real anchors for SEO/accessibility; smooth scroll respects reduced motion
// via CSS (scroll-behavior is overridden by the global media query).

export function TableOfContents({
  sections,
}: {
  sections: { id: string; label: string }[];
}) {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const headings = sections
      .map((s) => document.getElementById(s.id))
      .filter((el): el is HTMLElement => !!el);
    if (headings.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-20% 0px -70% 0px" },
    );
    headings.forEach((h) => observer.observe(h));
    return () => observer.disconnect();
  }, [sections]);

  if (sections.length === 0) return null;

  return (
    <>
      {/* Mobile jump menu */}
      <nav aria-label="Jump to section" className="mb-8 w-full lg:hidden">
        <select
          className="w-full px-3 py-2 font-ui text-sm"
          style={{
            background: "var(--bg-surface)",
            color: "var(--text-primary)",
            border: "1px solid var(--border-default)",
            borderRadius: "var(--radius-md)",
          }}
          value=""
          onChange={(e) => {
            if (e.target.value) {
              document
                .getElementById(e.target.value)
                ?.scrollIntoView({ behavior: "smooth" });
            }
          }}
        >
          <option value="">Jump to section…</option>
          {sections.map((s) => (
            <option key={s.id} value={s.id}>
              {s.label}
            </option>
          ))}
        </select>
      </nav>

      {/* Desktop sidebar */}
      <nav
        aria-label="Table of contents"
        className="sticky top-24 hidden h-fit w-48 shrink-0 lg:block"
      >
        <ul
          className="space-y-1 border-l pl-4"
          style={{ borderColor: "var(--border-subtle)" }}
        >
          {sections.map((s) => (
            <li key={s.id} className="relative">
              {active === s.id && (
                <span
                  aria-hidden
                  className="absolute -left-4 top-0 h-full w-px"
                  style={{
                    background: "var(--highlight-cyan)",
                    boxShadow: "var(--glow-cyan-soft)",
                  }}
                />
              )}
              <a
                href={`#${s.id}`}
                className="block py-1 font-ui text-sm"
                style={{
                  color:
                    active === s.id
                      ? "var(--highlight-cyan)"
                      : "var(--text-muted)",
                }}
                onClick={(e) => {
                  e.preventDefault();
                  document
                    .getElementById(s.id)
                    ?.scrollIntoView({ behavior: "smooth" });
                  history.replaceState(null, "", `#${s.id}`);
                }}
              >
                {s.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}

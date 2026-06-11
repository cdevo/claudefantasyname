"use client";

import { useState } from "react";
import Link from "next/link";
import type { ComposedName } from "@/lib/name-composition";
import { GeneratorWidget, type GeneratorEntity } from "./GeneratorWidget";

// Category-page mode (pages-and-generator-spec §2.6): the widget gains an
// entity selector — tabs when few entities, dropdown when many or on mobile.
// Switching remounts the widget (keyed) with that entity's config; the
// featured entity's names arrive server-rendered, others fetch on mount.

export interface SelectableEntity extends GeneratorEntity {
  name: string;
}

const TABS_MAX = 5;

export function CategoryGenerator({
  entities,
  featuredInitialNames,
  featuredInitialReason,
}: {
  entities: SelectableEntity[];
  featuredInitialNames: ComposedName[];
  featuredInitialReason?: string;
}) {
  const [activeId, setActiveId] = useState(entities[0]?.id);
  const active = entities.find((e) => e.id === activeId) ?? entities[0];
  if (!active) return null;
  const isFeatured = active.id === entities[0].id;

  const selector = (
    <div className="flex flex-wrap items-center gap-3">
      {entities.length <= TABS_MAX ? (
        <div
          role="tablist"
          aria-label="Choose a generator"
          className="hidden flex-wrap gap-1 sm:flex"
        >
          {entities.map((e) => (
            <button
              key={e.id}
              role="tab"
              aria-selected={e.id === active.id}
              className="cursor-pointer px-4 py-2 font-ui text-sm tracking-wide"
              style={{
                color:
                  e.id === active.id
                    ? "var(--highlight-cyan)"
                    : "var(--text-secondary)",
                borderBottom: `2px solid ${
                  e.id === active.id ? "var(--highlight-cyan)" : "transparent"
                }`,
              }}
              onClick={() => setActiveId(e.id)}
            >
              {e.name}
            </button>
          ))}
        </div>
      ) : null}

      {/* Dropdown: always on mobile, and on desktop when many entities */}
      <select
        aria-label="Choose a generator"
        className={`w-full px-3 py-2 font-ui text-sm sm:w-auto ${
          entities.length <= TABS_MAX ? "sm:hidden" : ""
        }`}
        style={{
          background: "var(--bg-night)",
          color: "var(--text-primary)",
          border: "1px solid var(--border-default)",
          borderRadius: "var(--radius-md)",
        }}
        value={active.id}
        onChange={(e) => setActiveId(e.target.value)}
      >
        {entities.map((e) => (
          <option key={e.id} value={e.id}>
            {e.name}
          </option>
        ))}
      </select>

      <Link
        href={`/${active.categorySlug}/${active.slug}`}
        className="ml-auto font-ui text-sm"
        style={{ color: "var(--text-link)" }}
      >
        full guide →
      </Link>
    </div>
  );

  return (
    <GeneratorWidget
      key={active.id}
      entity={active}
      initialNames={isFeatured ? featuredInitialNames : []}
      initialReason={isFeatured ? featuredInitialReason : undefined}
      autoGenerate={!isFeatured}
      selector={selector}
    />
  );
}

"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { NavEntity } from "@/components/chrome/NavBar";

// Hero search (home-page-spec §3.3): prominent input, entity autocomplete,
// navigates straight to the entity page on select.
export function HeroSearch({ searchIndex }: { searchIndex: NavEntity[] }) {
  const [query, setQuery] = useState("");
  const router = useRouter();

  const matches =
    query.length >= 2
      ? searchIndex
          .filter((e) => e.name.toLowerCase().includes(query.toLowerCase()))
          .slice(0, 6)
      : [];

  return (
    <div className="relative mx-auto w-full max-w-xl">
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && matches[0]) {
            router.push(`/${matches[0].categorySlug}/${matches[0].slug}`);
          }
        }}
        placeholder="Search for any entity — elf, dragon, drow…"
        aria-label="Search entities"
        className="w-full px-5 py-3 font-ui text-base outline-none"
        style={{
          background: "rgba(19, 24, 69, 0.85)",
          color: "var(--text-primary)",
          border: "1px solid var(--border-accent)",
          borderRadius: "var(--radius-md)",
          boxShadow: "var(--glow-magenta-soft)",
        }}
      />
      {matches.length > 0 && (
        <ul
          className="absolute inset-x-0 top-full z-20 mt-1 py-2 text-left"
          style={{
            background: "var(--bg-surface)",
            border: "1px solid var(--border-default)",
            borderRadius: "var(--radius-md)",
            boxShadow: "var(--shadow-lg)",
          }}
        >
          {matches.map((e) => (
            <li key={`${e.categorySlug}/${e.slug}`}>
              <Link
                href={`/${e.categorySlug}/${e.slug}`}
                className="block px-4 py-2 font-body"
                style={{ color: "var(--text-primary)" }}
              >
                {e.name}
                {e.categoryName && (
                  <span style={{ color: "var(--text-muted)" }}>
                    {" "}
                    · {e.categoryName}
                  </span>
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

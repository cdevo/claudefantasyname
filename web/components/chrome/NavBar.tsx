"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SITE_NAME } from "@/lib/site";

export type NavEntity = {
  slug: string;
  name: string;
  categorySlug: string;
  categoryName?: string;
};

export type NavCategory = {
  slug: string;
  name: string;
  entities: NavEntity[];
};

export function NavBar({
  categories,
  searchIndex,
}: {
  categories: NavCategory[];
  searchIndex: NavEntity[];
}) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [query, setQuery] = useState("");
  const navRef = useRef<HTMLElement>(null);
  const pathname = usePathname();

  // Close everything on navigation
  useEffect(() => {
    setDropdownOpen(false);
    setSearchOpen(false);
    setMobileOpen(false);
    setQuery("");
  }, [pathname]);

  // Close on outside click. mousedown, not click: by click-time React has
  // already swapped the 🔍 button for the input, so contains() would see the
  // unmounted button as "outside" and instantly close what was just opened.
  useEffect(() => {
    function onPress(e: MouseEvent) {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
        setSearchOpen(false);
      }
    }
    document.addEventListener("mousedown", onPress);
    return () => document.removeEventListener("mousedown", onPress);
  }, []);

  const matches =
    query.length >= 2
      ? searchIndex
          .filter((e) => e.name.toLowerCase().includes(query.toLowerCase()))
          .slice(0, 8)
      : [];

  return (
    <nav
      ref={navRef}
      className="sticky top-0 z-50 border-b"
      style={{
        background: "var(--bg-overlay)",
        backdropFilter: "blur(8px)",
        borderColor: "var(--border-subtle)",
      }}
      aria-label="Primary"
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-6 px-4 sm:px-6">
        {/* Wordmark */}
        <Link
          href="/"
          className="font-display text-xl"
          style={{
            color: "var(--highlight-cyan)",
            textShadow: "var(--glow-cyan-soft)",
          }}
        >
          {SITE_NAME}
        </Link>

        {/* Categories dropdown (desktop) */}
        <div className="relative hidden md:block">
          <button
            type="button"
            className="font-ui text-sm tracking-wide cursor-pointer px-3 py-2"
            style={{ color: "var(--text-secondary)" }}
            aria-expanded={dropdownOpen}
            aria-haspopup="true"
            onClick={() => setDropdownOpen((v) => !v)}
          >
            Categories ▾
          </button>
          {dropdownOpen && (
            <div
              className="absolute left-0 top-full mt-1 grid w-[640px] grid-cols-3 gap-4 p-6"
              style={{
                background: "var(--bg-surface)",
                border: "1px solid var(--border-default)",
                borderRadius: "var(--radius-lg)",
                boxShadow: "var(--shadow-lg)",
              }}
            >
              {categories.map((cat) => (
                <div key={cat.slug}>
                  <Link
                    href={`/${cat.slug}`}
                    className="font-ui text-sm block mb-2"
                    style={{ color: "var(--text-primary)" }}
                  >
                    {cat.name}
                  </Link>
                  <ul className="space-y-1">
                    {cat.entities.map((e) => (
                      <li key={e.slug}>
                        <Link
                          href={`/${e.categorySlug}/${e.slug}`}
                          className="font-body text-sm"
                          style={{ color: "var(--text-muted)" }}
                        >
                          {e.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex-1" />

        {/* Search (desktop) */}
        <div className="relative hidden md:block">
          {searchOpen ? (
            <input
              autoFocus
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Escape" && setSearchOpen(false)}
              placeholder="Search for any entity…"
              className="w-64 px-3 py-1.5 font-ui text-sm outline-none"
              style={{
                background: "var(--bg-surface)",
                border: "1px solid var(--border-highlight)",
                borderRadius: "var(--radius-md)",
                color: "var(--text-primary)",
              }}
              aria-label="Search entities"
            />
          ) : (
            <button
              type="button"
              className="cursor-pointer p-2 font-ui text-sm"
              style={{ color: "var(--text-secondary)" }}
              aria-label="Open search"
              onClick={() => setSearchOpen(true)}
            >
              🔍
            </button>
          )}
          {matches.length > 0 && (
            <ul
              className="absolute right-0 top-full mt-1 w-72 py-2"
              style={{
                background: "var(--bg-surface)",
                border: "1px solid var(--border-default)",
                borderRadius: "var(--radius-md)",
                boxShadow: "var(--shadow-md)",
              }}
            >
              {matches.map((e) => (
                <li key={e.slug}>
                  <Link
                    href={`/${e.categorySlug}/${e.slug}`}
                    className="block px-4 py-1.5 font-body text-sm"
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

        {/* Satchel */}
        <Link
          href="/saved"
          className="p-2 font-ui text-sm"
          style={{ color: "var(--text-secondary)" }}
          aria-label="The Satchel: saved names"
          data-satchel-target
        >
          🎒
        </Link>

        {/* Hamburger (mobile) */}
        <button
          type="button"
          className="cursor-pointer p-2 font-ui md:hidden"
          style={{ color: "var(--text-secondary)" }}
          aria-label="Open menu"
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((v) => !v)}
        >
          ☰
        </button>
      </div>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 top-16 z-40 overflow-y-auto p-6 md:hidden"
          style={{ background: "var(--bg-overlay)", backdropFilter: "blur(12px)" }}
        >
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search for any entity…"
            className="mb-3 w-full px-3 py-2 font-ui text-sm outline-none"
            style={{
              background: "var(--bg-surface)",
              border: "1px solid var(--border-highlight)",
              borderRadius: "var(--radius-md)",
              color: "var(--text-primary)",
            }}
            aria-label="Search entities"
          />
          {matches.length > 0 && (
            <ul className="mb-6 space-y-1">
              {matches.map((e) => (
                <li key={e.slug}>
                  <Link
                    href={`/${e.categorySlug}/${e.slug}`}
                    className="block py-1 font-body"
                    style={{ color: "var(--text-primary)" }}
                  >
                    {e.name}
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <ul className="space-y-6">
            {categories.map((cat) => (
              <li key={cat.slug}>
                <Link
                  href={`/${cat.slug}`}
                  className="font-display text-xl block mb-2"
                  style={{ color: "var(--highlight-cyan)" }}
                >
                  {cat.name}
                </Link>
                <ul className="space-y-1 pl-2">
                  {cat.entities.map((e) => (
                    <li key={e.slug}>
                      <Link
                        href={`/${e.categorySlug}/${e.slug}`}
                        className="font-body"
                        style={{ color: "var(--text-secondary)" }}
                      >
                        {e.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </div>
      )}
    </nav>
  );
}

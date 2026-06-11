"use client";

// The Satchel — saved names in localStorage (PRD §5.4/§5.5). No server state.

export interface SavedName {
  text: string;
  pronunciation: string;
  entity_slug: string;
  ts: number;
}

const KEY = "fng:saved";

export function getSaved(): SavedName[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as SavedName[]) : [];
  } catch {
    return [];
  }
}

export function isSaved(text: string): boolean {
  return getSaved().some((s) => s.text === text);
}

export function saveName(name: Omit<SavedName, "ts">): void {
  const saved = getSaved();
  if (saved.some((s) => s.text === name.text)) return;
  saved.push({ ...name, ts: Date.now() });
  window.localStorage.setItem(KEY, JSON.stringify(saved));
  window.dispatchEvent(new CustomEvent("satchel:change"));
}

export function removeName(text: string): void {
  const saved = getSaved().filter((s) => s.text !== text);
  window.localStorage.setItem(KEY, JSON.stringify(saved));
  window.dispatchEvent(new CustomEvent("satchel:change"));
}

// Share URL: /list?e=<entity_slug>&n=<name1>~<name2>~... (PRD §5.5)
export function buildShareUrl(entitySlug: string, names: string[]): string {
  const n = names.map(encodeURIComponent).join("~");
  return `/list?e=${encodeURIComponent(entitySlug)}&n=${n}`;
}

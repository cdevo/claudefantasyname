"use client";

// Browser speech synthesis for pronunciation respellings (PRD §5.2) and
// the syllable timing used by the Spotlight constellation (experience §4.2).

export function speechAvailable(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

export interface Syllable {
  text: string;
  stressed: boolean; // stressed syllable is written in caps: ay-LIN-druh
}

// A respelling like "ay-LIN-druh GAL-an-wen" → syllable segments across words.
export function splitSyllables(respelling: string): Syllable[] {
  return respelling
    .split(/[\s-]+/)
    .filter(Boolean)
    .map((s) => ({
      text: s,
      stressed: s === s.toUpperCase() && /[A-Z]/.test(s),
    }));
}

// Rough utterance duration estimate used to distribute constellation pulses.
// rate 0.85 ≈ 280ms per syllable + a small tail.
export function estimateDuration(respelling: string): number {
  const syllables = splitSyllables(respelling).length;
  return syllables * 280 + 200;
}

export function speak(respelling: string): void {
  if (!speechAvailable()) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(
    respelling.replace(/-/g, " ").toLowerCase(),
  );
  utterance.rate = 0.85;
  window.speechSynthesis.speak(utterance);
}

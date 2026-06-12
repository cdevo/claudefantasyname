"use client";

// Browser speech synthesis for pronunciation respellings (PRD §5.2) and
// the syllable timing used by the Spotlight constellation (experience §4.2).

import { AUDIO_MODE } from "./site";

export function speechAvailable(): boolean {
  return (
    AUDIO_MODE === "browser" &&
    typeof window !== "undefined" &&
    "speechSynthesis" in window
  );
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
// rate 0.85 ≈ 250ms per syllable + a small tail.
export function estimateDuration(respelling: string): number {
  const syllables = splitSyllables(respelling).length;
  return syllables * 250 + 200;
}

// Voice quality varies wildly by device. Prefer the neural/natural voices
// modern browsers ship (Edge "Natural", Chrome "Google" voices) over the
// legacy robotic defaults. Cached after first resolution; getVoices() is
// empty until the async voiceschanged event on some browsers.
let cachedVoice: SpeechSynthesisVoice | null = null;
let voicesHooked = false;

function scoreVoice(v: SpeechSynthesisVoice): number {
  if (!v.lang.toLowerCase().startsWith("en")) return -1;
  let score = 0;
  if (/natural|neural/i.test(v.name)) score += 4;
  if (/google/i.test(v.name)) score += 3;
  if (/aria|jenny|guy|sonia|libby|emma|andrew/i.test(v.name)) score += 2;
  if (v.lang === "en-US") score += 1;
  return score;
}

function pickVoice(): SpeechSynthesisVoice | null {
  const voices = window.speechSynthesis.getVoices();
  if (voices.length === 0) return null;
  const best = [...voices].sort((a, b) => scoreVoice(b) - scoreVoice(a))[0];
  return best && scoreVoice(best) >= 0 ? best : null;
}

export function speak(respelling: string): void {
  if (!speechAvailable()) return;
  window.speechSynthesis.cancel();

  if (!cachedVoice) {
    cachedVoice = pickVoice();
    if (!cachedVoice && !voicesHooked) {
      voicesHooked = true;
      window.speechSynthesis.addEventListener(
        "voiceschanged",
        () => {
          cachedVoice = pickVoice();
        },
        { once: true },
      );
    }
  }

  // Join syllables within each word ("ay-LIN-druh" → "aylindruh") so the
  // engine reads a flowing word instead of staccato fragments; words stay
  // separated so multi-part names keep their natural pause.
  const text = respelling
    .split(/\s+/)
    .map((word) => word.replace(/-/g, ""))
    .join(" ")
    .toLowerCase();

  const utterance = new SpeechSynthesisUtterance(text);
  if (cachedVoice) utterance.voice = cachedVoice;
  utterance.rate = 0.85;
  window.speechSynthesis.speak(utterance);
}

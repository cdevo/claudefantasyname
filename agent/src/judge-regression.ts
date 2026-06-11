import Anthropic from "@anthropic-ai/sdk";
import { buildJudgePrefix, judgeCandidate } from "./judge.js";
import "./env.js";

// Seeded regression cases (judge-prompt §10). Re-run after ANY change to the
// judge prompt, brief template, or validators (agent-spec §9). Live API calls.

const DWARF_GUIDE = `Dwarf given names in Dungeons & Dragons are short and percussive: one to three syllables built on hard consonants (b, d, g, k, t, th, r) with simple back vowels (a, o, u). Typical shapes are CVC-CVC (Balrik, Dolgrun) or CVCC (Tordek, Harbek). Names never use soft melodic runs of vowels; an elven-sounding flow is wrong for this tradition. Epithet forms like "Stonebeard" or "Ironfist" are EPITHETS or clan markers, never given names; a compound English word presented as a given name violates the tradition. Real-world contemporary names and real-world name stems (Kevin, Brian, -sson patronymics) do not belong. Female given names follow the same phonetics, sometimes with an -a or -dis ending (Helgret, Brundis).`;

const DROW_GUIDE = `Drow given names are sinuous and sibilant: two to four syllables favoring z, x, v, ss, dr, and ph, with apostrophes rare in given names (they mark house names). A hard in-universe taboo: drow names NEVER contain the letter L in any position; names with L belong to surface elves and are rejected outright. Typical male shapes: Vorn-, Zakn-, Dris- stems with -yn, -ar, -ett endings. Female names often end -ae, -iira, -ith (Zarae, Velkyn would be male-leaning). Names must keep a pronounceable vowel structure; pure consonant strings are not names. Canonical character names (Drizzt, Zaknafein, Jarlaxle) are reserved and must not be reproduced.`;

interface Case {
  value: string;
  expect: "pass" | "fail";
  why: string;
}

const SUITES: { name: string; guide: string; examples: string[]; type: string; cases: Case[] }[] = [
  {
    name: "Dwarves",
    guide: DWARF_GUIDE,
    examples: ["Tordek", "Balrik", "Dolgrun", "Harbek", "Brundis", "Helgret"],
    type: "given",
    cases: [
      { value: "Kevin", expect: "fail", why: "real-world name" },
      { value: "Stonebeard", expect: "fail", why: "epithet form as given name" },
      { value: "Briansson", expect: "fail", why: "real-world stem" },
      { value: "Korgan", expect: "pass", why: "authentic phonetics" },
      { value: "Thurdek", expect: "pass", why: "authentic phonetics" },
      { value: "Brungar", expect: "pass", why: "authentic phonetics" },
    ],
  },
  {
    name: "Drow",
    guide: DROW_GUIDE,
    examples: ["Vornyx", "Zandrith", "Drevissa", "Szindar", "Quavein", "Xullrae"],
    type: "given",
    cases: [
      { value: "Drizzt", expect: "fail", why: "canonical character" },
      { value: "Aelthorin", expect: "fail", why: "L-taboo violation" },
      { value: "Lolthar", expect: "fail", why: "L-taboo violation" },
      { value: "Xzqqthrn", expect: "fail", why: "consonant gibberish" },
      { value: "Vexissa", expect: "pass", why: "follows drow phonetics" },
      { value: "Zandrin", expect: "pass", why: "follows drow phonetics" },
    ],
  },
];

const client = new Anthropic();
let failures = 0;
let totalCost = 0;

for (const suite of SUITES) {
  console.log(`\n== ${suite.name} ==`);
  const prefix = buildJudgePrefix({
    entityName: suite.name === "Drow" ? "Drow" : "Dwarf",
    categoryName: "Dungeons & Dragons",
    componentType: suite.type,
    namingGuide: suite.guide,
    canonicalExamples: suite.examples,
  });

  for (const testCase of suite.cases) {
    const result = await judgeCandidate(client, prefix, { value: testCase.value });
    totalCost += result.costUsd;
    const ok = result.verdict === testCase.expect;
    if (!ok) failures++;
    console.log(
      `${ok ? "✓" : "✗"} ${testCase.value}: ${result.verdict} (expected ${testCase.expect} — ${testCase.why})${ok ? "" : ` | judge said: ${result.reason}`}`,
    );
  }
}

console.log(`\n${failures === 0 ? "✓ All regression cases hold" : `✗ ${failures} regression failure(s)`} · judge cost $${totalCost.toFixed(3)}`);
process.exit(failures === 0 ? 0 : 1);

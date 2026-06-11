import { readFile } from "node:fs/promises";
import path from "node:path";
import { AGENT_ROOT } from "./env.js";
import { runAgent } from "./pipeline.js";

// npm run agent:queue — process /agent/queue/queue.json sequentially
// (agent-spec §1). Format: ["dnd/drow", "tolkien/dwarf", ...]

const queuePath = path.join(AGENT_ROOT, "queue", "queue.json");
let entries: string[];
try {
  entries = JSON.parse(await readFile(queuePath, "utf8")) as string[];
} catch {
  console.error(`No queue file at ${queuePath}`);
  process.exit(1);
}

for (const entry of entries) {
  const [category, entity] = entry.split("/");
  console.log(`\n=== queue: ${entry} ===`);
  try {
    await runAgent(category, entity);
  } catch (err) {
    console.error(`Queue entry ${entry} failed: ${(err as Error).message}`);
  }
}

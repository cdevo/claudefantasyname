import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { BACKUPS_DIR } from "./env.js";
import { serviceClient } from "./db.js";

// npm run export — dump the curated pool to /content/backups/<YYYY-MM-DD>/
// (operations §4). The operator commits the snapshots; /content is the
// pool's version history.

const TABLES = ["entities", "name_components", "entity_relationships"] as const;
const PAGE = 1000;

const supabase = serviceClient();
const stamp = new Date().toISOString().slice(0, 10);
const dir = path.join(BACKUPS_DIR, stamp);
await mkdir(dir, { recursive: true });

for (const table of TABLES) {
  const rows: unknown[] = [];
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await supabase
      .from(table)
      .select("*")
      .order("id")
      .range(from, from + PAGE - 1);
    if (error) {
      console.error(`✗ ${table}: ${error.message}`);
      process.exit(1);
    }
    rows.push(...(data ?? []));
    if (!data || data.length < PAGE) break;
  }
  const file = path.join(dir, `${table}.json`);
  await writeFile(file, JSON.stringify(rows, null, 2), "utf8");
  console.log(`✓ ${table}: ${rows.length} rows → content/backups/${stamp}/${table}.json`);
}

console.log("\nExport complete. Commit the snapshot:");
console.log(`  git add content/backups/${stamp}; git commit -m "backup ${stamp}"`);

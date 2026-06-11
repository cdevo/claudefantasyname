import { runAgent } from "./pipeline.js";

// npm run agent <category>/<entity> [-- --resume]
const args = process.argv.slice(2);
const target = args.find((a) => !a.startsWith("--"));
if (!target || !/^[a-z0-9-]+\/[a-z0-9-]+$/.test(target)) {
  console.error("Usage: npm run agent <category>/<entity> [-- --resume]");
  process.exit(2);
}
const [category, entity] = target.split("/");
await runAgent(category, entity, { resume: args.includes("--resume") });

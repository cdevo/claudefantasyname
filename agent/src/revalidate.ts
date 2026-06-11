import { env } from "./env.js";
import { serviceClient } from "./db.js";

// npm run revalidate <category>/<entity> — manual ISR retry (operations §8).
const target = process.argv.slice(2).find((a) => !a.startsWith("--"));
if (!target || !/^[a-z0-9-]+\/[a-z0-9-]+$/.test(target)) {
  console.error("Usage: npm run revalidate <category>/<entity>");
  process.exit(2);
}
const [categorySlug, entitySlug] = target.split("/");

const res = await fetch(`${env.siteUrl}/api/revalidate`, {
  method: "POST",
  headers: {
    "content-type": "application/json",
    "x-revalidate-secret": env.revalidateSecret,
  },
  body: JSON.stringify({
    paths: [`/${categorySlug}/${entitySlug}`, `/${categorySlug}`],
  }),
});

const status: "success" | "failed" = res.ok ? "success" : "failed";
console.log(
  res.ok
    ? `✓ Revalidated /${categorySlug}/${entitySlug} (+ category + home)`
    : `✗ Revalidation failed: HTTP ${res.status}`,
);

await serviceClient().from("publish_log").insert({
  entity_slug: entitySlug,
  category_slug: categorySlug,
  action: "revalidate",
  status,
  revalidation_status: status,
});
process.exit(res.ok ? 0 : 1);

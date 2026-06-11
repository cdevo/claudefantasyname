import { config } from "dotenv";
import { fileURLToPath } from "node:url";
import path from "node:path";

const here = path.dirname(fileURLToPath(import.meta.url));
export const AGENT_ROOT = path.resolve(here, "..");
export const REPO_ROOT = path.resolve(AGENT_ROOT, "..");
export const DRAFTS_DIR = path.join(REPO_ROOT, "content", "drafts");
export const BACKUPS_DIR = path.join(REPO_ROOT, "content", "backups");

config({ path: path.join(AGENT_ROOT, ".env.local"), quiet: true });

function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    console.error(`Missing env var ${name} (agent/.env.local)`);
    process.exit(1);
  }
  return value;
}

export const env = {
  supabaseUrl: required("SUPABASE_URL"),
  serviceRoleKey: required("SUPABASE_SERVICE_ROLE_KEY"),
  anonKey: process.env.SUPABASE_ANON_KEY ?? "",
  revalidateSecret: required("REVALIDATE_SECRET"),
  siteUrl: process.env.SITE_URL ?? "http://localhost:3000",
};

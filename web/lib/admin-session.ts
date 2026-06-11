import { createHmac, timingSafeEqual } from "node:crypto";

// Admin session tokens (operations §2). HMAC-SHA256 keyed on ADMIN_PASSWORD +
// a constant salt; token = "<expiry-ms>.<hex signature>". No external deps.
// Imported by proxy.ts (Node runtime in Next 16) and the admin route handlers
// — never by client components (it reads a server-only env var).

const SALT = "fantasy-name-admin-session-v1";
const SESSION_DURATION_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

export const ADMIN_COOKIE = "admin_session";

function sign(expiry: string, password: string): string {
  return createHmac("sha256", `${password}${SALT}`).update(expiry).digest("hex");
}

export function createSessionToken(): string {
  const password = process.env.ADMIN_PASSWORD;
  if (!password) throw new Error("ADMIN_PASSWORD is not set");
  const expiry = String(Date.now() + SESSION_DURATION_MS);
  return `${expiry}.${sign(expiry, password)}`;
}

export function verifySessionToken(token: string | undefined): boolean {
  const password = process.env.ADMIN_PASSWORD;
  if (!password || !token) return false;

  const dot = token.indexOf(".");
  if (dot === -1) return false;
  const expiry = token.slice(0, dot);
  const signature = token.slice(dot + 1);

  if (!/^\d+$/.test(expiry) || Number(expiry) < Date.now()) return false;

  const expected = Buffer.from(sign(expiry, password), "utf8");
  const provided = Buffer.from(signature, "utf8");
  return (
    expected.length === provided.length && timingSafeEqual(expected, provided)
  );
}

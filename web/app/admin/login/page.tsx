import type { Metadata } from "next";

// /admin/login (operations §2). Plain form POST to the login route handler;
// wrong password redirects back here with ?error=1 for the inline error.

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin login",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <div className="flex min-h-[60vh] items-center justify-center px-6">
      <form
        method="post"
        action="/api/admin/login"
        className="w-full max-w-sm p-8"
        style={{
          background: "var(--bg-surface)",
          border: "1px solid var(--border-default)",
          borderRadius: "var(--radius-lg)",
          boxShadow: "var(--shadow-md)",
        }}
      >
        <h1 className="font-display text-3xl">Admin</h1>
        <p
          className="mt-1 font-body text-sm"
          style={{ color: "var(--text-muted)" }}
        >
          The curation desk is keyholder-only.
        </p>

        <label
          htmlFor="password"
          className="mt-6 block font-ui text-xs uppercase tracking-wider"
          style={{ color: "var(--text-secondary)" }}
        >
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          autoFocus
          autoComplete="current-password"
          className="mt-2 w-full px-3 py-2 font-mono text-sm"
          style={{
            background: "var(--bg-night)",
            border: "1px solid var(--border-default)",
            borderRadius: "var(--radius-md)",
            color: "var(--text-primary)",
          }}
        />

        {error && (
          <p className="mt-3 font-ui text-sm" style={{ color: "var(--error)" }}>
            Wrong password.
          </p>
        )}

        <button
          type="submit"
          className="mt-6 w-full cursor-pointer py-2.5 font-ui tracking-wide"
          style={{
            background: "var(--accent-magenta)",
            color: "var(--text-on-accent)",
            border: "none",
            borderRadius: "var(--radius-md)",
            boxShadow: "var(--glow-magenta-soft)",
          }}
        >
          Enter
        </button>
      </form>
    </div>
  );
}

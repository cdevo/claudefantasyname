import Link from "next/link";

// 404 — "Uncharted" (experience-spec §2.4): a lone lantern in empty dark.
export default function NotFound() {
  return (
    <div
      className="flex min-h-[70vh] flex-col items-center justify-center px-6 text-center"
      style={{ background: "var(--bg-deep)" }}
    >
      {/* The lantern: a single point of magenta warmth in the dark */}
      <div className="relative mb-10">
        <div
          aria-hidden
          className="absolute -inset-16"
          style={{
            background:
              "radial-gradient(circle, rgba(229, 75, 155, 0.18) 0%, transparent 65%)",
          }}
        />
        <div
          aria-hidden
          className="pixel-art relative mx-auto h-10 w-6"
          style={{
            background:
              "linear-gradient(to top, var(--accent-magenta) 10%, var(--accent-glow) 45%, transparent 50%), linear-gradient(var(--bg-surface-2), var(--bg-surface-2))",
            border: "2px solid var(--bg-surface-2)",
            borderRadius: "2px",
            boxShadow: "var(--glow-magenta)",
          }}
        />
      </div>

      <h1 className="font-display text-4xl" style={{ color: "var(--text-primary)" }}>
        You&apos;ve wandered off the atlas
      </h1>
      <p className="mt-3 font-body" style={{ color: "var(--text-secondary)" }}>
        This place isn&apos;t charted. The lantern will see you home.
      </p>
      <Link
        href="/"
        className="mt-8 px-6 py-2 font-ui tracking-wide"
        style={{
          color: "var(--text-on-accent)",
          background: "var(--accent-magenta)",
          borderRadius: "var(--radius-md)",
          boxShadow: "var(--glow-magenta-soft)",
        }}
      >
        Return to the atlas
      </Link>
    </div>
  );
}

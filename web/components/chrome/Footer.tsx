import Link from "next/link";
import { SITE_NAME, LEGAL_DISCLAIMER } from "@/lib/site";

// "The Campfire" (experience-spec §2.1): the one deliberately warm moment.
// The sprite slot is /realms/shared/campfire.png; until art arrives the CSS
// flame + glow below is the coded fallback (§6.7).
export function Footer() {
  return (
    <footer
      className="relative mt-24 overflow-hidden"
      style={{
        background: "var(--bg-deep)",
        borderTop: "1px solid var(--border-subtle)",
      }}
    >
      {/* Warm glow pooling upward into the links */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-64"
        style={{
          background:
            "radial-gradient(ellipse 50% 80% at 50% 100%, rgba(229, 75, 155, 0.18) 0%, rgba(229, 75, 155, 0.06) 45%, transparent 70%)",
        }}
      />

      <div className="relative mx-auto max-w-7xl px-6 py-16 text-center">
        {/* Campfire sprite slot with coded fallback */}
        <div className="mx-auto mb-8 flex h-16 w-16 items-end justify-center">
          <div
            aria-hidden
            className="campfire-fallback pixel-art"
            style={{
              width: "24px",
              height: "28px",
              background:
                "url('/realms/shared/campfire.png') center bottom / contain no-repeat",
            }}
          >
            <div
              style={{
                width: "100%",
                height: "100%",
                background:
                  "linear-gradient(to top, var(--accent-magenta) 0%, var(--accent-pink) 55%, var(--accent-glow) 80%, transparent 100%)",
                clipPath:
                  "polygon(50% 0%, 65% 30%, 85% 45%, 75% 75%, 100% 100%, 0% 100%, 25% 70%, 15% 45%, 35% 30%)",
                filter: "drop-shadow(0 0 12px rgba(229, 75, 155, 0.6))",
              }}
            />
          </div>
        </div>

        <nav aria-label="Footer" className="mb-8">
          <ul className="flex flex-wrap items-center justify-center gap-x-8 gap-y-2">
            <li>
              <Link href="/about" className="font-ui text-sm tracking-wide">
                About
              </Link>
            </li>
            <li>
              <a
                href="mailto:christopherdevona@gmail.com"
                className="font-ui text-sm tracking-wide"
              >
                Contact
              </a>
            </li>
            <li>
              <Link href="/privacy" className="font-ui text-sm tracking-wide">
                Privacy
              </Link>
            </li>
          </ul>
        </nav>

        <p
          className="mx-auto max-w-3xl font-body text-xs leading-relaxed"
          style={{ color: "var(--text-muted)" }}
        >
          {LEGAL_DISCLAIMER}
        </p>

        <p
          className="mt-6 font-ui text-xs tracking-wide"
          style={{ color: "var(--text-muted)" }}
        >
          © {new Date().getFullYear()} {SITE_NAME} · The traveler rests here.
        </p>
      </div>
    </footer>
  );
}

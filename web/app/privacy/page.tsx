import type { Metadata } from "next";
import { SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy",
};

export default function PrivacyPage() {
  return (
    <div className="guide-content mx-auto max-w-2xl px-6 py-16">
      <h1 className="font-display text-4xl">Privacy</h1>
      <p className="mt-6 font-body" style={{ color: "var(--text-secondary)" }}>
        {SITE_NAME} has no accounts and stores nothing about you on our
        servers. Saved names live in your browser&apos;s local storage and never
        leave your device. We use privacy-friendly, aggregate analytics
        (Vercel Analytics) to see which pages are visited — no cookies, no
        cross-site tracking, no personal data.
      </p>
    </div>
  );
}

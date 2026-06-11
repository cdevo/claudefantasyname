import type { Metadata } from "next";
import { SITE_NAME } from "@/lib/site";

// Stub — full E-E-A-T methodology page lands in Step 5 (operations §5).
export const metadata: Metadata = {
  title: "About",
};

export default function AboutPage() {
  return (
    <div className="guide-content mx-auto max-w-2xl px-6 py-16">
      <h1 className="font-display text-4xl">About {SITE_NAME}</h1>
      <p className="mt-6 font-body" style={{ color: "var(--text-secondary)" }}>
        {SITE_NAME} is run by Chris, a lifelong fantasy reader and tabletop
        player. Every name pool here is researched from canonical sources,
        generated to documented lore rules, and reviewed by a human before it
        can appear. A full methodology write-up is coming before launch.
      </p>
    </div>
  );
}

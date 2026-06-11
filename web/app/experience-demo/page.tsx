import type { Metadata } from "next";
import { ParticleCanvas } from "@/components/experience/ParticleCanvas";
import { SceneBand } from "@/components/experience/SceneBand";
import { DioramaCard } from "@/components/experience/DioramaCard";
import { REALM_LABELS, type Realm } from "@/components/experience/realm-art";

// Dev-only gallery: every realm's coded fallback scene and diorama at once,
// so the operator can eyeball the §6.7 fallbacks before art arrives.
export const metadata: Metadata = {
  title: "Experience layer demo",
  robots: { index: false, follow: false },
};

const REALMS = Object.keys(REALM_LABELS) as Realm[];

export default function ExperienceDemoPage() {
  return (
    <div className="relative">
      <ParticleCanvas variant="fireflies" count={80} className="!fixed z-0" />

      <div className="relative z-10">
        <h1 className="px-6 py-10 font-display text-3xl">
          Experience layer — fallback gallery
        </h1>

        {REALMS.map((realm) => (
          <SceneBand key={realm} realm={realm}>
            <h2
              className="font-display text-4xl"
              style={{ textShadow: "var(--glow-cyan-soft)" }}
            >
              {REALM_LABELS[realm]}
            </h2>
          </SceneBand>
        ))}

        <div className="mx-auto grid max-w-6xl gap-8 p-10 sm:grid-cols-2 lg:grid-cols-3">
          {REALMS.map((realm) => (
            <DioramaCard
              key={realm}
              realm={realm}
              title={realm}
              description={`Diorama fallback for ${REALM_LABELS[realm]}.`}
              href="/experience-demo"
            />
          ))}
        </div>
      </div>
    </div>
  );
}

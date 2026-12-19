import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/sections/section-heading";
import { FORMATION_PHASES, FORMATION_SLOTS } from "@/features/club/formation";
import { PitchMarkings } from "./pitch-markings";

/** Static 4-3-3 shape (build-up phase). Decorative: the principles are listed as text alongside. */
function MiniFormation() {
  return (
    <div
      aria-hidden
      className="relative mx-auto aspect-[68/104] w-full max-w-[20rem] overflow-hidden rounded-[6px] border border-white/15 bg-pitch-800 shadow-[0_50px_100px_-50px_rgb(0_0_0/0.8)]"
    >
      <PitchMarkings />
      {FORMATION_SLOTS.map((slot) => {
        const [x, y] = slot.positions.build;
        return (
          <span
            key={slot.id}
            className="absolute flex size-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/40 bg-navy-950/85 font-display text-[0.6rem] font-bold text-ivory-50"
            style={{ left: `${x}%`, top: `${y}%` }}
          >
            {slot.short}
          </span>
        );
      })}
    </div>
  );
}

/** Football identity summary on /club, linking to the full explainer. */
export function IdentityTeaser() {
  return (
    <section
      id="identity"
      aria-labelledby="club-identity-heading"
      className="surface-dark grain relative overflow-hidden bg-pitch-900 py-section text-ivory-50"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(45%_55%_at_75%_40%,rgb(251_197_22/0.08),transparent_70%)]"
      />
      <div className="relative z-10 container-site grid items-center gap-16 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <SectionHeading
            id="club-identity-heading"
            eyebrow="Our football identity"
            title={
              <>
                Proactive, <span className="text-gold-300">purposeful</span> football
              </>
            }
            lead={
              <>
                Golden Queens is developing an identity based on proactive, purposeful football. The club&apos;s
                planned playing model is built around a <span className="whitespace-nowrap">4-3-3</span> formation.
              </>
            }
          />

          <Reveal delay={0.1}>
            <ol className="mt-12 grid gap-px overflow-hidden rounded-[4px] bg-white/10 sm:grid-cols-3">
              {FORMATION_PHASES.map((phase, index) => (
                <li key={phase.key} className="bg-pitch-900/95 p-6">
                  <span aria-hidden className="font-display text-sm font-bold text-gold-300">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <p className="mt-3 font-display text-lg leading-snug font-bold">{phase.principle}</p>
                </li>
              ))}
            </ol>
            <p className="mt-6 inline-flex rounded-full border border-gold-300/50 px-3 py-1 font-display text-[0.65rem] font-bold tracking-[0.14em] text-gold-200 uppercase">
              Planned playing model
            </p>
          </Reveal>

          <Reveal delay={0.16}>
            <Link
              href="/club/philosophy"
              className="group mt-8 flex w-fit items-center gap-2 font-display text-sm font-semibold tracking-[0.14em] uppercase"
            >
              <span className="link-underline">Read about our football identity</span>
              <ArrowRight aria-hidden className="size-4 text-gold-300 transition-transform group-hover:translate-x-1" />
            </Link>
          </Reveal>
        </div>

        <Reveal delay={0.12} className="lg:col-span-5">
          <MiniFormation />
        </Reveal>
      </div>
    </section>
  );
}

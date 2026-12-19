import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { FormationPitch } from "@/components/club/formation-pitch";
import { Reveal } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/sections/section-heading";

/** The club's football identity and its interactive, planned 4-3-3. */
export function IdentitySection() {
  return (
    <section
      aria-labelledby="identity-heading"
      className="surface-dark grain relative overflow-hidden bg-pitch-900 py-section text-ivory-50"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(45%_55%_at_80%_30%,rgb(251_197_22/0.08),transparent_70%)]"
      />
      <div className="relative z-10 container-site">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
          <SectionHeading
            id="identity-heading"
            className="lg:col-span-7"
            eyebrow="Our football identity"
            title={
              <>
                Proactive, purposeful <span className="text-gold-300">football</span>
              </>
            }
            lead={
              <>
                Golden Queens is building towards a planned <span className="whitespace-nowrap">4-3-3</span> playing model: press high, defend
                collectively and build play through short, purposeful passing.
              </>
            }
          />
          <Reveal delay={0.1} className="lg:col-span-5">
            <p className="leading-relaxed text-navy-100">
              Coaching moves from simple principles to more complex team behaviours, helping players understand
              the game, recognise situations and make intelligent decisions together. Physical preparation is
              approached progressively and responsibly.
            </p>
            <Link
              href="/club/philosophy"
              className="group mt-6 inline-flex items-center gap-2 font-display text-sm font-semibold tracking-[0.14em] uppercase"
            >
              <span className="link-underline">Read about our football identity</span>
              <ArrowRight aria-hidden className="size-4 text-gold-300 transition-transform group-hover:translate-x-1" />
            </Link>
          </Reveal>
        </div>

        <Reveal delay={0.1} className="mt-16">
          <FormationPitch />
        </Reveal>
      </div>
    </section>
  );
}

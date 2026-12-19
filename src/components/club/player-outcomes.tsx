import { Reveal } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/sections/section-heading";
import { playerOutcomes } from "@/content/club";

/** The kind of footballer the club intends to develop, as a large typographic list. */
export function PlayerOutcomes() {
  return (
    <section
      aria-labelledby="outcomes-heading"
      className="surface-dark grain relative overflow-hidden bg-navy-950 py-section text-ivory-50"
    >
      <div className="container-site grid gap-14 lg:grid-cols-12">
        <SectionHeading
          id="outcomes-heading"
          className="lg:col-span-5"
          eyebrow="The players we aim to develop"
          title={
            <>
              Intelligent players, <span className="text-gold-300">working together</span>
            </>
          }
        />

        <ol className="lg:col-span-7">
          {playerOutcomes.map((outcome, index) => (
            <Reveal
              as="li"
              key={outcome}
              delay={index * 0.07}
              className="flex items-baseline gap-6 border-b border-white/12 py-6 first:pt-0 md:py-8"
            >
              <span aria-hidden className="font-athletic text-lg font-bold text-gold-300">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="font-display text-[clamp(1.6rem,1.1rem+2vw,3rem)] leading-[1.05] font-extrabold tracking-tight uppercase">
                {outcome}
              </span>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}

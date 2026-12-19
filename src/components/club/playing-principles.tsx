import { Reveal } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/sections/section-heading";
import { FORMATION_PHASES } from "@/features/club/formation";

/** The three stated principles of the planned 4-3-3, as editorial cards. */
export function PlayingPrinciples() {
  return (
    <section aria-labelledby="principles-heading" className="bg-ivory-50 py-section">
      <div className="container-site">
        <SectionHeading
          id="principles-heading"
          eyebrow="Playing principles"
          title={
            <>
              Three principles. <span className="text-gold-700">One way of playing.</span>
            </>
          }
          lead={
            <>
              The club&apos;s planned playing model is built around a <span className="whitespace-nowrap">4-3-3</span> formation, with an ambition
              to press high, defend collectively and build play through short, purposeful passing.
            </>
          }
        />

        <ol className="mt-16 grid gap-4 md:grid-cols-3">
          {FORMATION_PHASES.map((phase, index) => (
            <Reveal
              as="li"
              key={phase.key}
              delay={index * 0.08}
              className="group relative flex min-h-[20rem] flex-col overflow-hidden rounded-[4px] border border-navy-950/10 bg-white p-8 transition-shadow duration-500 hover:shadow-[0_30px_60px_-30px_rgb(7_17_43/0.35)]"
            >
              <span
                aria-hidden
                className="font-athletic text-7xl leading-none font-extrabold text-transparent [-webkit-text-stroke:1px_var(--color-gold-600)]"
              >
                {String(index + 1).padStart(2, "0")}
              </span>
              <p className="mt-auto pt-10 eyebrow text-gold-700">{phase.label}</p>
              <h3 className="mt-3 font-display text-2xl leading-tight font-extrabold tracking-tight text-navy-950 uppercase">
                {phase.principle}
              </h3>
              <p className="mt-4 leading-relaxed text-stone-600">{phase.description}</p>
              <span
                aria-hidden
                className="absolute inset-x-0 bottom-0 h-1 origin-left scale-x-0 bg-gold-500 transition-transform duration-500 ease-out-expo group-hover:scale-x-100"
              />
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}

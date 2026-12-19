import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/sections/section-heading";
import { learningElements } from "@/content/club";

/** How coaching progresses, and what is part of every player's learning. */
export function CoachingApproach() {
  return (
    <section id="coaching" aria-labelledby="coaching-heading" className="bg-white py-section">
      <div className="container-site">
        <SectionHeading
          id="coaching-heading"
          eyebrow="How we coach"
          title={
            <>
              From simple principles to <span className="text-crimson-600">team behaviours</span>
            </>
          }
          lead="Coaching is designed to move from simple principles to more complex team behaviours."
        />

        <Reveal delay={0.08} className="mt-14">
          <div className="relative overflow-hidden rounded-[4px] bg-navy-950 px-6 py-8 text-ivory-50 sm:px-10">
            <div
              aria-hidden
              className="absolute inset-y-0 left-0 w-full bg-linear-to-r from-navy-950 via-navy-800 to-crimson-800/70"
            />
            <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="eyebrow text-[0.65rem] text-gold-300">Start</p>
                <p className="mt-2 font-display text-xl font-extrabold uppercase">Simple principles</p>
              </div>
              <div aria-hidden className="hidden flex-1 items-center gap-2 px-6 sm:flex">
                <span className="h-px flex-1 bg-linear-to-r from-gold-300/30 to-gold-300" />
                <ArrowRight className="size-5 text-gold-300" />
              </div>
              <div className="sm:text-right">
                <p className="eyebrow text-[0.65rem] text-gold-300">Progress to</p>
                <p className="mt-2 font-display text-xl font-extrabold uppercase">Complex team behaviours</p>
              </div>
            </div>
          </div>
        </Reveal>

        <div className="mt-16 grid gap-10 lg:grid-cols-12">
          <Reveal className="lg:col-span-4">
            <h3 className="font-display text-2xl font-extrabold tracking-tight text-navy-950 uppercase">
              Part of every player&apos;s learning
            </h3>
            <p className="mt-4 leading-relaxed text-stone-600">
              Each of these is an important part of the learning process at Golden Queens.
            </p>
          </Reveal>
          <Reveal delay={0.08} className="lg:col-span-8">
            <ul className="flex flex-wrap gap-3">
              {learningElements.map((element) => (
                <li
                  key={element}
                  className="rounded-full border border-navy-950/15 bg-ivory-50 px-5 py-2.5 font-display text-sm font-semibold tracking-wide text-navy-950"
                >
                  {element}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

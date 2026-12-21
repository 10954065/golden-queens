import { ClubPhoto } from "@/components/media/club-photo";
import { Reveal } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/sections/section-heading";
import { developmentPrinciples } from "@/content/academy";

/** Development is progressive and matched to each player's age and experience. */
export function DevelopmentPace() {
  return (
    <section
      aria-labelledby="pace-heading"
      className="surface-dark grain relative isolate overflow-hidden bg-navy-950 py-section text-ivory-50"
    >
      <div className="absolute inset-y-0 right-0 -z-10 hidden w-1/2 lg:block">
        <ClubPhoto slug="technique-turn" sizes="50vw" className="opacity-55" />
        <div className="absolute inset-0 bg-linear-to-r from-navy-950 via-navy-950/70 to-navy-950/20" />
      </div>

      <div className="container-site grid gap-14 lg:grid-cols-12">
        <SectionHeading
          id="pace-heading"
          eyebrow="Progressive and age-appropriate"
          title={
            <>
              Development at the <span className="text-gold-300">right pace</span>
            </>
          }
          lead="Development is progressive and appropriate to the player's age and experience."
          className="lg:col-span-5"
        />

        <ol className="space-y-4 lg:col-span-6 lg:col-start-7 lg:self-end">
          {developmentPrinciples.map((principle, index) => (
            <Reveal
              as="li"
              key={principle.title}
              delay={index * 0.08}
              className="flex gap-6 rounded-[4px] border border-white/12 bg-navy-950/70 p-6 backdrop-blur-sm sm:p-7"
            >
              <span
                aria-hidden
                className="tabular font-display text-4xl leading-none font-extrabold text-transparent [-webkit-text-stroke:1px_var(--color-gold-300)]"
              >
                {index + 1}
              </span>
              <div>
                <h3 className="font-display text-lg font-bold tracking-tight uppercase">{principle.title}</h3>
                <p className="mt-2 leading-relaxed text-navy-100">{principle.body}</p>
              </div>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}

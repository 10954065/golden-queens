import Link from "next/link";
import { ArrowRight, GraduationCap } from "lucide-react";
import { CrownMark } from "@/components/brand/crown-mark";
import { Reveal } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/sections/section-heading";
import { Button } from "@/components/ui/button";

/** Stages drawn from the club's stated approach; the final stage is an ambition, not an achievement. */
const stages = [
  {
    title: "First touch",
    body: "Beginners are welcome. Players learn the game properly in a safe, encouraging environment and build healthy habits from the start.",
  },
  {
    title: "Strong foundations",
    body: "Technical, physical, tactical and social development, delivered in a structured and progressive way before players move on.",
  },
  {
    title: "Game understanding",
    body: "Coaching moves from simple principles to more complex team behaviours, so players read situations and make intelligent decisions.",
  },
  {
    title: "Senior ambition",
    body: "A key ambition is to establish and grow a senior women's team and progress through the Ghanaian women's league structure.",
    tag: "Long-term ambition",
  },
] as const;

type PathwayLink = { label: string; href: string };

type PathwayProps = {
  /** Anchor id for in-page navigation. */
  id?: string;
  /** The closing call to action; defaults to the academy page. */
  action?: PathwayLink;
};

const DEFAULT_ACTION: PathwayLink = { label: "About the academy", href: "/academy" };

export function Pathway({ id, action = DEFAULT_ACTION }: PathwayProps) {
  return (
    <section
      id={id}
      aria-labelledby="pathway-heading"
      className="surface-dark relative isolate overflow-hidden bg-crimson-900 py-section text-ivory-50"
    >
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[radial-gradient(70%_80%_at_100%_0%,rgb(180_19_32/0.45),transparent_65%),radial-gradient(60%_70%_at_0%_100%,rgb(4_10_28/0.7),transparent_70%)]"
      />
      {/* Narrow screens would show only the crown's base bars, as stray stripes: keep it to md and up. */}
      <CrownMark className="pointer-events-none absolute -right-20 -bottom-30 -z-10 hidden w-[38rem] text-white/[0.04] md:block" />

      <div className="container-site">
        <SectionHeading
          id="pathway-heading"
          eyebrow="Development pathway"
          title={
            <>
              How players <span className="text-gold-300">progress</span>
            </>
          }
          lead="A patient, progressive pathway that supports girls from their earliest steps in football towards senior competition."
        />

        <div className="relative mt-16">
          <span
            aria-hidden
            className="absolute top-[1.375rem] right-0 left-0 hidden h-px bg-linear-to-r from-gold-400/70 via-gold-400/30 to-gold-400/10 lg:block"
          />
          <ol className="relative grid gap-10 md:grid-cols-2 lg:grid-cols-4 lg:gap-6">
            {stages.map((stage, index) => (
              <Reveal as="li" key={stage.title} delay={index * 0.08} className="relative">
                <span className="relative flex size-11 items-center justify-center rounded-full border border-gold-400/70 bg-crimson-900 font-display text-lg font-bold text-gold-300">
                  {index + 1}
                </span>
                <h3 className="mt-6 font-display text-xl font-extrabold tracking-tight uppercase">{stage.title}</h3>
                {"tag" in stage ? (
                  <p className="mt-2 inline-flex rounded-full border border-gold-300/50 px-2.5 py-0.5 font-display text-[0.62rem] font-bold tracking-[0.14em] text-gold-200 uppercase">
                    {stage.tag}
                  </p>
                ) : null}
                <p className="mt-3 text-sm leading-relaxed text-crimson-100/85">{stage.body}</p>
              </Reveal>
            ))}
          </ol>
        </div>

        <Reveal className="mt-16 flex flex-col gap-8 rounded-[4px] border border-white/12 bg-white/[0.04] p-7 sm:flex-row sm:items-center sm:justify-between sm:p-9">
          <div className="flex items-start gap-4">
            <GraduationCap aria-hidden className="mt-0.5 size-7 shrink-0 text-gold-300" strokeWidth={1.5} />
            <p className="max-w-2xl leading-relaxed text-crimson-50">
              <strong className="font-display font-bold uppercase">Education and welfare are part of the programme.</strong>{" "}
              Growth and opportunity beyond the football pitch, in an environment where young players feel safe,
              valued, supported and motivated to improve.
            </p>
          </div>
          <Button asChild variant="gold" size="lg" className="shrink-0">
            <Link href={action.href}>
              {action.label} <ArrowRight aria-hidden />
            </Link>
          </Button>
        </Reveal>
      </div>
    </section>
  );
}

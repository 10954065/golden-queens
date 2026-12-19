import { CoachingApproach } from "@/components/club/coaching-approach";
import { FormationPitch } from "@/components/club/formation-pitch";
import { PhysicalPreparation } from "@/components/club/physical-preparation";
import { PlayerOutcomes } from "@/components/club/player-outcomes";
import { PlayingPrinciples } from "@/components/club/playing-principles";
import { RecruitmentCta } from "@/components/home/recruitment-cta";
import { Reveal } from "@/components/motion/reveal";
import { PageHero } from "@/components/sections/page-hero";
import { SectionHeading } from "@/components/sections/section-heading";
import { JsonLd } from "@/components/seo/json-ld";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Football Identity",
  description:
    "The football identity of Golden Queens Sporting Club: a planned 4-3-3 that presses high, defends collectively and builds play through short, purposeful passing.",
  path: "/club/philosophy",
});

/** The club's football philosophy and planned playing model. */
export default function PhilosophyPage() {
  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "The Club", path: "/club" },
          { name: "Football Identity", path: "/club/philosophy" },
        ])}
      />
      <PageHero
        eyebrow="Football identity"
        title={["Proactive, purposeful", "football."]}
        photo="match-pressing"
        crumbs={[{ label: "The Club", href: "/club" }, { label: "Football Identity" }]}
        lead={
          <p>
            Golden Queens is developing an identity based on proactive, purposeful football, built around a planned{" "}
            <span className="whitespace-nowrap">4-3-3</span> formation.
          </p>
        }
      >
        <p className="mt-8 inline-flex w-fit animate-fade rounded-full border border-gold-300/50 px-3 py-1 font-display text-[0.65rem] font-bold tracking-[0.14em] text-gold-200 uppercase [animation-delay:550ms]">
          Planned playing model
        </p>
      </PageHero>

      <PlayingPrinciples />

      <section
        aria-labelledby="formation-heading"
        className="surface-dark grain relative overflow-hidden bg-pitch-900 py-section text-ivory-50"
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(45%_55%_at_80%_30%,rgb(251_197_22/0.08),transparent_70%)]"
        />
        <div className="relative z-10 container-site">
          <SectionHeading
            id="formation-heading"
            eyebrow="The planned 4-3-3"
            title={
              <>
                How each <span className="text-gold-300">position plays</span>
              </>
            }
            lead="Switch between phases of play and select a position to see how each role contributes. This is an illustration of the planned playing model, not a team sheet."
          />
          <Reveal delay={0.1} className="mt-16">
            <FormationPitch />
          </Reveal>
        </div>
      </section>

      <CoachingApproach />
      <PlayerOutcomes />
      <PhysicalPreparation />
      <RecruitmentCta />
    </>
  );
}

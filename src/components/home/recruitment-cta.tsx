import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ClubPhoto } from "@/components/media/club-photo";
import { Reveal } from "@/components/motion/reveal";
import { TextReveal } from "@/components/motion/text-reveal";
import { Button } from "@/components/ui/button";

/** Closing call to action for prospective players and their families. */
export function RecruitmentCta() {
  return (
    <section
      aria-labelledby="recruitment-heading"
      className="surface-dark grain relative isolate overflow-hidden bg-navy-950 py-section text-ivory-50"
    >
      <div className="absolute inset-0 -z-10">
        <ClubPhoto slug="sprint" sizes="100vw" className="opacity-50" focus="50% 30%" />
        <div className="absolute inset-0 bg-linear-to-r from-navy-950 via-navy-950/85 to-navy-950/30" />
        <div className="absolute inset-0 bg-linear-to-t from-navy-950 via-transparent to-navy-950/60" />
      </div>

      <div className="relative z-10 container-site">
        <div className="max-w-3xl">
          <p className="eyebrow flex items-center gap-3 text-gold-300">
            <span aria-hidden className="rule-gold w-8" />
            Join the Queens
          </p>
          <h2 id="recruitment-heading" className="mt-6 text-display-lg font-extrabold uppercase">
            <TextReveal lines={[{ text: "Your journey" }, { text: "starts here.", className: "text-gold-300" }]} />
          </h2>
          <Reveal delay={0.15}>
            <p className="mt-8 max-w-2xl text-lead text-navy-100">
              Golden Queens welcomes girls who want to learn the game, grow in confidence and be part of a
              supportive team — including beginners.
            </p>
            <div className="mt-10 flex flex-wrap gap-4">
              <Button asChild variant="gold" size="xl">
                <Link href="/join">
                  Start your application <ArrowRight aria-hidden />
                </Link>
              </Button>
              <Button asChild variant="outline-light" size="xl">
                <Link href="/academy">Explore the academy</Link>
              </Button>
            </div>
            <p className="mt-8 max-w-xl text-sm leading-relaxed text-navy-200">
              Applications for players under 18 are completed with a parent or guardian. Submitting an application
              does not guarantee selection.
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

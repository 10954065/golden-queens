import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Crest } from "@/components/brand/crest";
import { FixtureFeatureCard } from "@/components/fixtures/fixture-feature-card";
import { Reveal } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/sections/section-heading";
import { getMatchCentre } from "@/features/fixtures/queries";

function PendingCard({ title, body }: { title: string; body: string }) {
  return (
    <div className="flex h-full flex-col justify-center rounded-[4px] border border-dashed border-white/20 p-9">
      <p className="font-display text-lg font-bold uppercase">{title}</p>
      <p className="mt-2 text-sm leading-relaxed text-navy-200">{body}</p>
    </div>
  );
}

function MatchCentreEmpty() {
  return (
    <Reveal className="relative mt-14 overflow-hidden rounded-[4px] border border-white/12 bg-navy-900/70">
      <div className="grid items-center gap-10 p-8 sm:p-12 lg:grid-cols-[1.1fr_1fr]">
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-4 sm:gap-8">
          <div className="flex flex-col items-center gap-3 text-center">
            <Crest size={72} decorative />
            <span className="font-display text-sm font-bold uppercase">Golden Queens</span>
          </div>
          <span className="font-display text-5xl font-extrabold text-navy-300 sm:text-6xl">VS</span>
          <div className="flex flex-col items-center gap-3 text-center">
            <span
              aria-hidden
              className="flex size-[72px] items-center justify-center rounded-full border border-dashed border-white/25 font-display text-3xl text-navy-300"
            >
              ?
            </span>
            <span className="font-display text-sm font-bold text-navy-200 uppercase">To be announced</span>
          </div>
        </div>
        <div role="status">
          <h3 className="font-display text-display-sm font-extrabold uppercase">No fixtures announced yet</h3>
          <p className="mt-4 leading-relaxed text-navy-100">
            Confirmed fixtures and results will be published here as soon as they are arranged, along with any
            postponements or changes.
          </p>
          <Link
            href="#newsletter"
            className="mt-6 inline-flex items-center gap-2 font-display text-xs font-semibold tracking-[0.16em] text-gold-300 uppercase hover:text-gold-200"
          >
            Get announcements by email <ArrowRight aria-hidden className="size-3.5" />
          </Link>
        </div>
      </div>
    </Reveal>
  );
}

/** Next fixture and latest result from published match data, never invented. */
export async function MatchCentre() {
  const { next, latest } = await getMatchCentre();
  const hasData = Boolean(next || latest);

  return (
    <section
      aria-labelledby="match-centre-heading"
      className="surface-dark relative overflow-hidden bg-navy-950 py-section text-ivory-50"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(50%_60%_at_15%_0%,rgb(47_75_148/0.35),transparent_70%)]"
      />
      <div className="relative container-site">
        <SectionHeading
          id="match-centre-heading"
          eyebrow="Match centre"
          title={
            <>
              Next match and <span className="text-gold-300">latest result</span>
            </>
          }
          action={
            <Link
              href="/fixtures"
              className="group inline-flex items-center gap-2 font-display text-sm font-semibold tracking-[0.14em] uppercase"
            >
              <span className="link-underline">Fixtures &amp; results</span>
              <ArrowRight aria-hidden className="size-4 text-gold-300 transition-transform group-hover:translate-x-1" />
            </Link>
          }
        />
        {hasData ? (
          <div className="mt-14 grid gap-4 lg:grid-cols-2">
            <Reveal>
              {next ? (
                <FixtureFeatureCard fixture={next} label="Next match" />
              ) : (
                <PendingCard title="Next fixture to be announced" body="The next confirmed match will appear here." />
              )}
            </Reveal>
            <Reveal delay={0.08}>
              {latest ? (
                <FixtureFeatureCard fixture={latest} label="Latest result" />
              ) : (
                <PendingCard title="No results yet" body="Results will be published here after each confirmed match." />
              )}
            </Reveal>
          </div>
        ) : (
          <MatchCentreEmpty />
        )}
      </div>
    </section>
  );
}

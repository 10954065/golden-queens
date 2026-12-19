import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { EmptyState } from "@/components/feedback/empty-state";
import { FixtureBrowser } from "@/components/fixtures/fixture-browser";
import { FixtureFeatureCard } from "@/components/fixtures/fixture-feature-card";
import { FixtureListSkeleton } from "@/components/fixtures/fixture-list-skeleton";
import { MatchCentreNav } from "@/components/fixtures/match-centre-nav";
import { Reveal } from "@/components/motion/reveal";
import { PageHero } from "@/components/sections/page-hero";
import { JsonLd } from "@/components/seo/json-ld";
import { matchState } from "@/features/fixtures/presentation";
import { getUpcomingFixtures } from "@/features/fixtures/queries";
import { breadcrumbJsonLd, pageMetadata, withDemoRobots } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const { fixtures } = await getUpcomingFixtures();
  return withDemoRobots(
    pageMetadata({
      title: "Fixtures",
      description:
        "Upcoming matches for Golden Queens Sporting Club, with dates, kick-off times, competitions and venues.",
      path: "/fixtures",
    }),
    fixtures.some((fixture) => fixture.isDemo),
  );
}

async function UpcomingFixtures() {
  const { fixtures, ok } = await getUpcomingFixtures();
  if (!ok) {
    return (
      <EmptyState
        title="Fixtures can't be shown right now"
        description="Match information is temporarily unavailable. Please try again in a few minutes."
      />
    );
  }
  if (fixtures.length === 0) {
    return (
      <EmptyState
        title="No upcoming fixtures announced"
        description="Confirmed fixtures are published here as soon as they are arranged, along with any postponements or changes."
        action={
          <Link
            href="#newsletter"
            className="inline-flex items-center gap-2 font-display text-xs font-semibold tracking-[0.16em] text-navy-950 uppercase"
          >
            <span className="link-underline">Get announcements by email</span>
            <ArrowRight aria-hidden className="size-3.5 text-gold-700" />
          </Link>
        }
      />
    );
  }

  // The first match that is still to be played (or under way) gets the spotlight.
  const next = fixtures.find((fixture) => ["upcoming", "live"].includes(matchState(fixture)));
  const rest = next ? fixtures.filter((fixture) => fixture.id !== next.id) : fixtures;
  return (
    <div className="space-y-16">
      {next ? (
        <Reveal>
          <FixtureFeatureCard fixture={next} label="Next match" className="bg-navy-950 lg:p-12" />
        </Reveal>
      ) : null}
      {rest.length ? <FixtureBrowser fixtures={rest} mode="upcoming" /> : null}
    </div>
  );
}

/** Upcoming fixtures, soonest first. Only published matches appear. */
export default function FixturesPage() {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: "Fixtures", path: "/fixtures" }])} />
      <PageHero
        variant="compact"
        eyebrow="Match centre"
        title={["Upcoming", "fixtures."]}
        photo="match-duel"
        crumbs={[{ label: "Fixtures" }]}
        lead={<p>Confirmed matches for Golden Queens, with competitions and venues. Kick-off times are Ghana time (GMT).</p>}
      />
      <MatchCentreNav current="fixtures" />
      <section aria-label="Upcoming fixtures" className="bg-ivory-50 pt-section-sm pb-section">
        <div className="container-site">
          <Suspense fallback={<FixtureListSkeleton />}>
            <UpcomingFixtures />
          </Suspense>
        </div>
      </section>
    </>
  );
}

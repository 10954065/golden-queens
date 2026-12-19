import { Suspense } from "react";
import type { Metadata } from "next";
import { EmptyState } from "@/components/feedback/empty-state";
import { FixtureBrowser } from "@/components/fixtures/fixture-browser";
import { FixtureListSkeleton } from "@/components/fixtures/fixture-list-skeleton";
import { MatchCentreNav } from "@/components/fixtures/match-centre-nav";
import { PageHero } from "@/components/sections/page-hero";
import { JsonLd } from "@/components/seo/json-ld";
import { getResults } from "@/features/fixtures/queries";
import { breadcrumbJsonLd, pageMetadata, withDemoRobots } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const { fixtures } = await getResults();
  return withDemoRobots(
    pageMetadata({
      title: "Results",
      description: "Confirmed results for Golden Queens Sporting Club, with match reports where published.",
      path: "/fixtures/results",
    }),
    fixtures.some((fixture) => fixture.isDemo),
  );
}

async function Results() {
  const { fixtures, ok } = await getResults();
  if (!ok) {
    return (
      <EmptyState
        title="Results can't be shown right now"
        description="Match information is temporarily unavailable. Please try again in a few minutes."
      />
    );
  }
  if (fixtures.length === 0) {
    return (
      <EmptyState
        title="No results published yet"
        description="Results are added here after each confirmed match, with a match report where one is written."
      />
    );
  }
  return <FixtureBrowser fixtures={fixtures} mode="results" />;
}

/** Results and past matches, most recent first. */
export default function ResultsPage() {
  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Fixtures", path: "/fixtures" },
          { name: "Results", path: "/fixtures/results" },
        ])}
      />
      <PageHero
        variant="compact"
        eyebrow="Match centre"
        title={["Match", "results."]}
        photo="match-contest"
        crumbs={[{ label: "Fixtures", href: "/fixtures" }, { label: "Results" }]}
        lead={<p>Final scores from Golden Queens matches, newest first, with match reports where they have been published.</p>}
      />
      <MatchCentreNav current="results" />
      <section aria-label="Results" className="bg-ivory-50 pt-section-sm pb-section">
        <div className="container-site">
          <Suspense fallback={<FixtureListSkeleton />}>
            <Results />
          </Suspense>
        </div>
      </section>
    </>
  );
}

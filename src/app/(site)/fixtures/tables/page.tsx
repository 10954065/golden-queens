import { Suspense } from "react";
import type { Metadata } from "next";
import { EmptyState } from "@/components/feedback/empty-state";
import { FixtureListSkeleton } from "@/components/fixtures/fixture-list-skeleton";
import { MatchCentreNav } from "@/components/fixtures/match-centre-nav";
import { StandingsTable } from "@/components/fixtures/standings-table";
import { Reveal } from "@/components/motion/reveal";
import { PageHero } from "@/components/sections/page-hero";
import { JsonLd } from "@/components/seo/json-ld";
import { getCompetitionTables } from "@/features/fixtures/queries";
import { breadcrumbJsonLd, pageMetadata, withDemoRobots } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const { tables } = await getCompetitionTables();
  return withDemoRobots(
    pageMetadata({
      title: "Competition tables",
      description: "League and competition tables published by Golden Queens Sporting Club, as supplied by the organisers.",
      path: "/fixtures/tables",
    }),
    tables.some((table) => table.isDemo),
  );
}

async function Tables() {
  const { tables, ok } = await getCompetitionTables();
  if (!ok) {
    return (
      <EmptyState
        title="Tables can't be shown right now"
        description="Competition tables are temporarily unavailable. Please try again in a few minutes."
      />
    );
  }
  if (tables.length === 0) {
    return (
      <EmptyState
        title="No competition tables published yet"
        description="A table appears here once its standings have been supplied by the competition organiser."
      />
    );
  }
  return (
    <div className="space-y-10">
      {tables.map((table) => (
        <Reveal key={table.competition.slug}>
          <StandingsTable table={table} />
        </Reveal>
      ))}
    </div>
  );
}

/** Published competition tables. Nothing is calculated or estimated on this page. */
export default function TablesPage() {
  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Fixtures", path: "/fixtures" },
          { name: "Tables", path: "/fixtures/tables" },
        ])}
      />
      <PageHero
        variant="compact"
        eyebrow="Match centre"
        title={["Competition", "tables."]}
        photo="night-session"
        crumbs={[{ label: "Fixtures", href: "/fixtures" }, { label: "Tables" }]}
        lead={<p>League and competition standings, shown exactly as supplied by each organiser.</p>}
      />
      <MatchCentreNav current="tables" />
      <section aria-label="Competition tables" className="bg-ivory-50 pt-section-sm pb-section">
        <div className="container-site">
          <Suspense fallback={<FixtureListSkeleton rows={2} />}>
            <Tables />
          </Suspense>
        </div>
      </section>
    </>
  );
}

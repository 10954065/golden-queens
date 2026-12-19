import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { cn } from "cn";
import { MatchFacts } from "@/components/fixtures/match-facts";
import { matchCrumbs, MatchHero } from "@/components/fixtures/match-hero";
import { MatchReportCard } from "@/components/fixtures/match-report-card";
import { MatchTimeline } from "@/components/fixtures/match-timeline";
import { MatchdaySquad } from "@/components/fixtures/matchday-squad";
import { PageHero } from "@/components/sections/page-hero";
import { JsonLd } from "@/components/seo/json-ld";
import type { FixtureDetail } from "@/features/fixtures/match-detail";
import {
  competitionLine,
  hasScore,
  isResultsListed,
  matchSides,
  matchTitle,
} from "@/features/fixtures/presentation";
import { getFixtureDetail, getFixtureSlugs, type FixtureLookup } from "@/features/fixtures/queries";
import { sportsEventJsonLd } from "@/features/fixtures/structured-data";
import { formatMatchDay } from "@/lib/format";
import { breadcrumbJsonLd, pageMetadata, withDemoRobots } from "@/lib/seo";
import { isValidSlug } from "@/lib/slug";

type MatchPageProps = { params: Promise<{ slug: string }> };

/**
 * Cache Components needs at least one param to prerender. With no published
 * fixtures this value is returned instead; it can never be a real slug (it
 * fails the slug pattern), so it resolves to a 404 without a database read.
 */
const NO_FIXTURES_PLACEHOLDER = "__no-fixtures__";

export async function generateStaticParams(): Promise<{ slug: string }[]> {
  const slugs = await getFixtureSlugs();
  return slugs.length ? slugs.map((slug) => ({ slug })) : [{ slug: NO_FIXTURES_PLACEHOLDER }];
}

async function lookUp(slug: string): Promise<FixtureLookup> {
  return isValidSlug(slug) ? getFixtureDetail(slug) : { status: "missing" };
}

function describeMatch(fixture: FixtureDetail): string {
  const when = formatMatchDay(fixture.kickoffAt);
  const competition = competitionLine(fixture);
  const context = [competition, when].filter(Boolean).join(", ");
  if (hasScore(fixture) && fixture.status === "completed") {
    const { home, away } = matchSides(fixture);
    return `${home.name} ${home.goals}, ${away.name} ${away.goals}. ${context}.`;
  }
  return `${matchTitle(fixture)}: ${context}${fixture.venueName ? `, ${fixture.venueName}` : ""}.`;
}

export async function generateMetadata({ params }: MatchPageProps): Promise<Metadata> {
  const { slug } = await params;
  const lookup = await lookUp(slug);
  if (lookup.status !== "found") return { title: "Match", robots: { index: false } };
  const { fixture } = lookup;
  return withDemoRobots(
    pageMetadata({
      title: `${matchTitle(fixture)}, ${formatMatchDay(fixture.kickoffAt)}`,
      description: describeMatch(fixture),
      path: `/fixtures/${fixture.slug}`,
    }),
    fixture.isDemo,
  );
}

function MatchUnavailable() {
  return (
    <PageHero
      variant="compact"
      eyebrow="Match centre"
      title={["Match", "unavailable"]}
      crumbs={[{ label: "Fixtures", href: "/fixtures" }, { label: "Match unavailable" }]}
      lead={<p>This match can&apos;t be loaded right now. Please try again in a few minutes.</p>}
    />
  );
}

async function MatchView({ params }: MatchPageProps) {
  const { slug } = await params;
  const lookup = await lookUp(slug);
  if (lookup.status === "missing") notFound();
  if (lookup.status === "unavailable") return <MatchUnavailable />;

  const { fixture } = lookup;
  const event = sportsEventJsonLd(fixture);
  const crumbs = matchCrumbs(fixture).map((crumb) => ({
    name: crumb.label,
    path: crumb.href ?? `/fixtures/${fixture.slug}`,
  }));
  const hasSquad = fixture.squad.starters.length > 0 || fixture.squad.substitutes.length > 0;
  const hasMain = fixture.events.length > 0 || hasSquad || fixture.report !== null;
  const inResults = isResultsListed(fixture);

  return (
    <>
      <JsonLd data={breadcrumbJsonLd(crumbs)} />
      {event ? <JsonLd data={event} /> : null}
      <MatchHero fixture={fixture} />
      <div className="bg-ivory-50 py-section">
        <div className={cn("container-site", hasMain && "grid gap-12 lg:grid-cols-12 lg:gap-16")}>
          {hasMain ? (
            <div className="space-y-16 lg:col-span-8">
              {fixture.report ? <MatchReportCard report={fixture.report} /> : null}
              <MatchTimeline fixture={fixture} />
              <MatchdaySquad squad={fixture.squad} />
            </div>
          ) : null}
          <aside className={cn("space-y-6", hasMain ? "lg:col-span-4" : "mx-auto max-w-2xl")}>
            <MatchFacts fixture={fixture} />
            <Link
              href={inResults ? "/fixtures/results" : "/fixtures"}
              className="group inline-flex items-center gap-2 font-display text-xs font-semibold tracking-[0.16em] text-navy-950 uppercase"
            >
              <ArrowLeft aria-hidden className="size-3.5 text-gold-700 transition-transform group-hover:-translate-x-1" />
              <span className="link-underline">{inResults ? "All results" : "All fixtures"}</span>
            </Link>
          </aside>
        </div>
      </div>
    </>
  );
}

function MatchSkeleton() {
  return (
    <div aria-hidden className="surface-dark bg-navy-950">
      <div className="container-site flex min-h-[min(70svh,40rem)] flex-col items-center justify-center gap-8 pt-[calc(var(--header-h)+2.5rem)] pb-16">
        <div className="h-4 w-48 animate-pulse rounded bg-white/10" />
        <div className="flex w-full max-w-3xl items-center justify-between">
          <div className="size-20 animate-pulse rounded-full bg-white/10" />
          <div className="h-20 w-40 animate-pulse rounded bg-white/10" />
          <div className="size-20 animate-pulse rounded-full bg-white/10" />
        </div>
      </div>
    </div>
  );
}

/** A published match: scoreboard, events, squad, report and match information. */
export default function MatchPage({ params }: MatchPageProps) {
  return (
    <Suspense fallback={<MatchSkeleton />}>
      <MatchView params={params} />
    </Suspense>
  );
}

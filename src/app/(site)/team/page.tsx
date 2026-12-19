import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { EmptyState } from "@/components/feedback/empty-state";
import { RecruitmentCta } from "@/components/home/recruitment-cta";
import { PageHero } from "@/components/sections/page-hero";
import { JsonLd } from "@/components/seo/json-ld";
import { SquadBrowser } from "@/components/squad/squad-browser";
import { SquadComingSoon } from "@/components/squad/squad-coming-soon";
import { getSquad } from "@/features/players/queries";
import { breadcrumbJsonLd, pageMetadata, withDemoRobots } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const { players } = await getSquad();
  return withDemoRobots(
    pageMetadata({
      title: "The Squad",
      description:
        "Meet the players of Golden Queens Sporting Club, the women's football club based at Tuba Astro Turf, Greater Accra, Ghana.",
      path: "/team",
    }),
    players.some((player) => player.isDemo),
  );
}

async function Squad() {
  const { players, ok } = await getSquad();
  if (!ok) {
    return (
      <EmptyState
        title="The squad can't be shown right now"
        description="Player profiles are temporarily unavailable. Please try again in a few minutes."
      />
    );
  }
  if (players.length === 0) return <SquadComingSoon headingLevel="h2" />;
  return <SquadBrowser players={players} />;
}

function SquadSkeleton() {
  return (
    <div aria-hidden className="grid animate-pulse gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: 4 }, (_, index) => (
        <div key={index} className="aspect-[3/4] rounded-[4px] bg-navy-950/8" />
      ))}
    </div>
  );
}

/** The squad, by position, with filters and search. Only consented, published profiles appear. */
export default function TeamPage() {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: "Squad", path: "/team" }])} />
      <PageHero
        eyebrow="Our Team · The Squad"
        title={["Meet the", "Queens."]}
        photo="night-huddle"
        crumbs={[{ label: "Squad" }]}
        lead={
          <p>
            The players building Golden Queens. Every profile is published with the consent of the player — or of a
            parent or guardian for younger players.
          </p>
        }
      />

      <section aria-label="Squad" className="bg-ivory-50 py-section">
        <div className="container-site">
          <Suspense fallback={<SquadSkeleton />}>
            <Squad />
          </Suspense>
        </div>
      </section>

      <section aria-labelledby="staff-teaser-heading" className="border-t border-navy-950/10 bg-ivory-100 py-16">
        <div className="container-site flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="eyebrow text-gold-700">Behind the team</p>
            <h2 id="staff-teaser-heading" className="mt-3 font-display text-display-sm font-extrabold text-navy-950 uppercase">
              The technical team
            </h2>
            <p className="mt-3 max-w-xl text-stone-600">
              The coaches, specialists and club staff who guide the players&apos; development.
            </p>
          </div>
          <Link
            href="/team/staff"
            className="group inline-flex items-center gap-2 font-display text-sm font-semibold tracking-[0.14em] text-navy-950 uppercase"
          >
            <span className="link-underline">Meet the technical team</span>
            <ArrowRight aria-hidden className="size-4 text-gold-700 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </section>

      <RecruitmentCta />
    </>
  );
}

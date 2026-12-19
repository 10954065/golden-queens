import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { PageHero } from "@/components/sections/page-hero";
import { JsonLd } from "@/components/seo/json-ld";
import { TechnicalTeam } from "@/components/team/technical-team";
import { getTechnicalTeam } from "@/features/staff/queries";
import { breadcrumbJsonLd, pageMetadata, withDemoRobots } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const { members } = await getTechnicalTeam();
  return withDemoRobots(
    pageMetadata({
      title: "Technical Team",
      description:
        "The coaches, specialists and club management of Golden Queens Sporting Club, Greater Accra, Ghana.",
      path: "/team/staff",
    }),
    members.some((member) => member.isDemo),
  );
}

function TeamSkeleton() {
  return (
    <div aria-hidden className="grid animate-pulse gap-5 lg:grid-cols-2">
      {Array.from({ length: 2 }, (_, index) => (
        <div key={index} className="h-64 rounded-[4px] bg-navy-950/6" />
      ))}
    </div>
  );
}

/** Coaches, specialists and management. Only confirmed, consented profiles are shown. */
export default function TechnicalTeamPage() {
  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Squad", path: "/team" },
          { name: "Technical Team", path: "/team/staff" },
        ])}
      />
      <PageHero
        eyebrow="Our Team · Technical Team"
        title={["The people", "behind the Queens."]}
        photo="night-session"
        crumbs={[{ label: "Squad", href: "/team" }, { label: "Technical Team" }]}
        lead={
          <p>
            Coaches, specialists and club staff who guide the players&apos; development on and off the pitch —
            introduced here as appointments are confirmed.
          </p>
        }
      />

      <section aria-label="Technical team" className="bg-ivory-50 py-section">
        <div className="container-site">
          <Suspense fallback={<TeamSkeleton />}>
            <TechnicalTeam />
          </Suspense>
        </div>
      </section>

      <section aria-labelledby="staff-contact-heading" className="surface-dark bg-navy-950 py-16 text-ivory-50">
        <div className="container-site flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 id="staff-contact-heading" className="font-display text-display-sm font-extrabold uppercase">
              Questions for the club?
            </h2>
            <p className="mt-3 max-w-xl text-navy-100">
              Families, partners and anyone interested in the club&apos;s work can get in touch with the team directly.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button asChild variant="gold" size="lg">
              <Link href="/contact">Contact the club</Link>
            </Button>
            <Button asChild variant="outline-light" size="lg">
              <Link href="/team">View the squad</Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}

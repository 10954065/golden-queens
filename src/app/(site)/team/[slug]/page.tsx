import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Reveal } from "@/components/motion/reveal";
import { PageHero } from "@/components/sections/page-hero";
import { JsonLd } from "@/components/seo/json-ld";
import { SquadPlayerCard } from "@/components/squad/player-card";
import { PlayerHero } from "@/components/squad/player-hero";
import { PlayerStory } from "@/components/squad/player-story";
import { teammatesOf } from "@/components/squad/squad-filter-utils";
import { POSITION_GROUP_LABELS, POSITION_LABELS } from "@/features/players/labels";
import { getPlayerProfile, getPlayerSlugs, getSquad, type PlayerLookup } from "@/features/players/queries";
import type { PlayerCard } from "@/features/players/repository";
import { breadcrumbJsonLd, pageMetadata, withDemoRobots } from "@/lib/seo";
import { isValidSlug } from "@/lib/slug";

type PlayerPageProps = { params: Promise<{ slug: string }> };

/**
 * Cache Components needs at least one param to prerender. With no published
 * players this value is returned instead; it can never be a real slug (it
 * fails the slug pattern), so it resolves to a 404 without a database read.
 */
const NO_PLAYERS_PLACEHOLDER = "__no-players__";

const MORE_PLAYERS_LIMIT = 4;

export async function generateStaticParams(): Promise<{ slug: string }[]> {
  const slugs = await getPlayerSlugs();
  return slugs.length ? slugs.map((slug) => ({ slug })) : [{ slug: NO_PLAYERS_PLACEHOLDER }];
}

async function lookUp(slug: string): Promise<PlayerLookup> {
  return isValidSlug(slug) ? getPlayerProfile(slug) : { status: "missing" };
}

export async function generateMetadata({ params }: PlayerPageProps): Promise<Metadata> {
  const { slug } = await params;
  const lookup = await lookUp(slug);
  if (lookup.status !== "found") return { title: "Player profile", robots: { index: false } };

  const { player } = lookup;
  const position = (player.positionDetail ?? POSITION_LABELS[player.position]).toLowerCase();
  const metadata = pageMetadata({
    title: player.displayName,
    description: `${player.displayName}, ${position} for Golden Queens Sporting Club.`,
    path: `/team/${player.slug}`,
  });
  return withDemoRobots(
    {
      ...metadata,
      openGraph: {
        ...metadata.openGraph,
        images: player.photo ? [{ url: player.photo.url, alt: player.photo.alt }] : undefined,
      },
    },
    player.isDemo,
  );
}

function ProfileUnavailable() {
  return (
    <PageHero
      variant="compact"
      eyebrow="Squad"
      title={["Profile", "unavailable"]}
      crumbs={[{ label: "Squad", href: "/team" }, { label: "Profile unavailable" }]}
      lead={<p>This profile can&apos;t be loaded right now. Please try again in a few minutes.</p>}
    />
  );
}

async function MorePlayers({ player }: { player: Pick<PlayerCard, "id" | "position"> }) {
  const { players } = await getSquad();
  const teammates = teammatesOf(players, player, MORE_PLAYERS_LIMIT);
  if (teammates.length === 0) return null;
  const heading = teammates.every((teammate) => teammate.position === player.position)
    ? `More ${POSITION_GROUP_LABELS[player.position].toLowerCase()}`
    : "More from the squad";
  return (
    <section aria-labelledby="more-players-heading" className="border-t border-navy-950/10 bg-ivory-100 py-section">
      <div className="container-site">
        <h2 id="more-players-heading" className="font-display text-display-sm font-extrabold text-navy-950 uppercase">
          {heading}
        </h2>
        <ul className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {teammates.map((teammate, index) => (
            <Reveal as="li" key={teammate.id} delay={index * 0.06}>
              <SquadPlayerCard player={teammate} />
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}

async function PlayerProfileView({ params }: PlayerPageProps) {
  const { slug } = await params;
  const lookup = await lookUp(slug);
  if (lookup.status === "missing") notFound();
  if (lookup.status === "unavailable") return <ProfileUnavailable />;

  const { player, stats } = lookup;
  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Squad", path: "/team" },
          { name: player.displayName, path: `/team/${player.slug}` },
        ])}
      />
      <PlayerHero player={player} />
      <PlayerStory player={player} stats={stats} />
      <MorePlayers player={player} />
    </>
  );
}

function ProfileSkeleton() {
  return (
    <div aria-hidden className="surface-dark bg-navy-950">
      <div className="container-site grid min-h-[min(88svh,48rem)] items-end gap-10 pt-[calc(var(--header-h)+2.5rem)] pb-16 lg:grid-cols-12">
        <div className="aspect-[4/5] animate-pulse rounded-[4px] bg-white/5 lg:col-span-5" />
        <div className="space-y-6 lg:col-span-7">
          <div className="h-4 w-40 animate-pulse rounded bg-white/10" />
          <div className="h-24 w-3/4 animate-pulse rounded bg-white/10" />
        </div>
      </div>
    </div>
  );
}

/** A published player profile. Unknown, unpublished or unconsented slugs are a 404. */
export default function PlayerPage({ params }: PlayerPageProps) {
  return (
    <Suspense fallback={<ProfileSkeleton />}>
      <PlayerProfileView params={params} />
    </Suspense>
  );
}

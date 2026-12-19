import { and, asc, count, eq, inArray, sql, type SQL } from "drizzle-orm";
import type { Database } from "@/db/client";
import { fixtureEvents, fixtureSquadMembers, fixtures, players } from "@/db/schema";
import { isPublicPlayer, playerDisplayName, type PlayerPosition } from "@/features/players/repository";
import { selectFixtures, toSummary, type FixtureRow, type FixtureSummary } from "./repository";

export type FixtureEventKind = (typeof fixtureEvents.kind.enumValues)[number];
export type MatchdayRole = (typeof fixtureSquadMembers.role.enumValues)[number];

/** A person named on a match page. `slug` links to their public player profile. */
export interface MatchPerson {
  name: string;
  slug: string | null;
}

export interface MatchEvent {
  id: string;
  kind: FixtureEventKind;
  minute: number | null;
  addedTime: number | null;
  side: "club" | "opponent";
  /** Null when no name may be shown (see `subjectIsClubPlayer`). */
  subject: MatchPerson | null;
  /** Assist provider, or the player replaced in a substitution. Golden Queens players only. */
  related: MatchPerson | null;
  note: string | null;
}

export interface SquadMember {
  slug: string;
  name: string;
  shirtNumber: number | null;
  position: PlayerPosition;
  isCaptain: boolean;
}

export interface MatchdaySquad {
  starters: SquadMember[];
  substitutes: SquadMember[];
  /** True when some members are not listed because their profiles are not public. */
  hasUnlisted: boolean;
}

export interface MatchReport {
  slug: string;
  title: string;
  excerpt: string;
  bylineName: string | null;
  publishedAt: Date;
}

export interface FixtureDetail extends FixtureSummary {
  ticketInfo: string | null;
  report: MatchReport | null;
  events: MatchEvent[];
  squad: MatchdaySquad;
}

/** Generous caps: a match has far fewer events and squad members. */
const MAX_EVENTS = 100;
const MAX_SQUAD_MEMBERS = 40;

/**
 * Whether an event's subject is a Golden Queens player: the scorer of a goal
 * for the club, a club player booked or substituted, or a club player who
 * scored an own goal (credited to the opponent).
 */
export function subjectIsClubPlayer(kind: FixtureEventKind, forGoldenQueens: boolean): boolean {
  return kind === "own_goal" ? !forGoldenQueens : forGoldenQueens;
}

/**
 * Players who may be named on this match page: public profiles only, and only
 * those whose demo flag matches the fixture. A real match never names a
 * demonstration player, and a demonstration match never puts invented events
 * against a real player.
 */
function nameablePlayers(fixture: Pick<FixtureSummary, "isDemo">, now: Date): SQL {
  return and(isPublicPlayer(now), eq(players.isDemo, fixture.isDemo)) as SQL;
}

async function findNameablePlayers(
  db: Database,
  ids: readonly string[],
  fixture: Pick<FixtureSummary, "isDemo">,
  now: Date,
): Promise<Map<string, MatchPerson>> {
  if (ids.length === 0) return new Map();
  const rows = await db
    .select({
      id: players.id,
      slug: players.slug,
      firstName: players.firstName,
      lastName: players.lastName,
      knownAs: players.knownAs,
    })
    .from(players)
    .where(and(inArray(players.id, [...ids]), nameablePlayers(fixture, now)));
  return new Map(rows.map((row) => [row.id, { name: playerDisplayName(row), slug: row.slug }]));
}

/** Recorded events in match order; untimed events (notes) come last. */
export async function listMatchEvents(
  db: Database,
  fixture: Pick<FixtureSummary, "id" | "isDemo">,
  now: Date = new Date(),
): Promise<MatchEvent[]> {
  const rows = await db
    .select({
      id: fixtureEvents.id,
      kind: fixtureEvents.kind,
      minute: fixtureEvents.minute,
      addedTime: fixtureEvents.addedTime,
      forGoldenQueens: fixtureEvents.forGoldenQueens,
      playerId: fixtureEvents.playerId,
      relatedPlayerId: fixtureEvents.relatedPlayerId,
      subjectName: fixtureEvents.subjectName,
      note: fixtureEvents.note,
    })
    .from(fixtureEvents)
    .where(eq(fixtureEvents.fixtureId, fixture.id))
    .orderBy(
      sql`${fixtureEvents.minute} ASC NULLS LAST`,
      sql`${fixtureEvents.addedTime} ASC NULLS FIRST`,
      asc(fixtureEvents.sortOrder),
    )
    .limit(MAX_EVENTS);

  const linkedIds = new Set(
    rows.flatMap((row) => [row.playerId, row.relatedPlayerId]).filter((id): id is string => id != null),
  );
  const people = await findNameablePlayers(db, [...linkedIds], fixture, now);

  const nameable = (id: string | null) => (id ? (people.get(id) ?? null) : null);
  return rows.map((row) => {
    // Linked players count only where the subject is a club player, so a stray
    // link on an opponent's event can never name a Golden Queens player.
    const clubSubject = subjectIsClubPlayer(row.kind, row.forGoldenQueens);
    const opponentName = clubSubject ? null : row.subjectName?.trim() || null;
    const subject = clubSubject ? nameable(row.playerId) : opponentName ? { name: opponentName, slug: null } : null;
    // A note on an event linked to a player who cannot be named may name them, so it is withheld too.
    const hidesPlayer = [row.playerId, row.relatedPlayerId].some((id) => id != null && !people.has(id));
    return {
      id: row.id,
      kind: row.kind,
      minute: row.minute,
      addedTime: row.addedTime,
      side: row.forGoldenQueens ? "club" : "opponent",
      subject,
      related: clubSubject ? nameable(row.relatedPlayerId) : null,
      note: hidesPlayer ? null : row.note,
    };
  });
}

/** The matchday squad, listing only members whose profiles are public. */
export async function getMatchdaySquad(
  db: Database,
  fixture: Pick<FixtureSummary, "id" | "isDemo">,
  now: Date = new Date(),
): Promise<MatchdaySquad> {
  const [rows, [total]] = await Promise.all([
    db
      .select({
        role: fixtureSquadMembers.role,
        matchNumber: fixtureSquadMembers.shirtNumber,
        usualNumber: players.shirtNumber,
        isCaptain: fixtureSquadMembers.isCaptain,
        slug: players.slug,
        firstName: players.firstName,
        lastName: players.lastName,
        knownAs: players.knownAs,
        position: players.position,
      })
      .from(fixtureSquadMembers)
      .innerJoin(players, eq(players.id, fixtureSquadMembers.playerId))
      .where(and(eq(fixtureSquadMembers.fixtureId, fixture.id), nameablePlayers(fixture, now)))
      .orderBy(asc(fixtureSquadMembers.role), asc(fixtureSquadMembers.sortOrder), asc(players.lastName))
      .limit(MAX_SQUAD_MEMBERS),
    db.select({ total: count() }).from(fixtureSquadMembers).where(eq(fixtureSquadMembers.fixtureId, fixture.id)),
  ]);

  const members = rows.map((row) => ({
    role: row.role,
    member: {
      slug: row.slug,
      name: playerDisplayName(row),
      shirtNumber: row.matchNumber ?? row.usualNumber,
      position: row.position,
      isCaptain: row.isCaptain,
    },
  }));
  return {
    starters: members.filter((entry) => entry.role === "starter").map((entry) => entry.member),
    substitutes: members.filter((entry) => entry.role === "substitute").map((entry) => entry.member),
    hasUnlisted: (total?.total ?? 0) > rows.length,
  };
}

function toReport(row: FixtureRow): MatchReport | null {
  if (!row.reportSlug || !row.reportTitle || !row.reportPublishedAt) return null;
  return {
    slug: row.reportSlug,
    title: row.reportTitle,
    excerpt: row.reportExcerpt ?? "",
    bylineName: row.reportBylineName,
    publishedAt: row.reportPublishedAt,
  };
}

/** A published match with everything its page may show, or null when it is missing or unpublished. */
export async function findFixtureDetail(
  db: Database,
  slug: string,
  now: Date = new Date(),
): Promise<FixtureDetail | null> {
  const [row] = await selectFixtures(db, now)
    .where(and(eq(fixtures.slug, slug), eq(fixtures.publishStatus, "published")))
    .limit(1);
  if (!row) return null;

  const summary = toSummary(row, now);
  const [events, squad] = await Promise.all([
    listMatchEvents(db, summary, now),
    getMatchdaySquad(db, summary, now),
  ]);
  return { ...summary, ticketInfo: row.ticketInfo, report: toReport(row), events, squad };
}

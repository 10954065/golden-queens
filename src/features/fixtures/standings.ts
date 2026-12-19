import { asc, desc, eq, inArray } from "drizzle-orm";
import type { Database } from "@/db/client";
import { competitionStandings, competitions } from "@/db/schema";
import type { CompetitionRef } from "./repository";

export interface StandingRow {
  position: number;
  teamName: string;
  isGoldenQueens: boolean;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
  points: number;
  note: string | null;
}

export interface CompetitionTable {
  competition: CompetitionRef;
  /** The date the table was correct on, as supplied. */
  asOf: Date;
  source: string | null;
  isDemo: boolean;
  rows: StandingRow[];
}

/** Generous caps: a club plays in a handful of competitions, each with a short table. */
export const MAX_TABLES = 12;
export const MAX_TABLE_ROWS = 40;

/**
 * Published competition tables, most recently updated first. Tables are
 * entered as supplied by the organiser; a published competition without any
 * rows is left out rather than shown empty.
 */
export async function listCompetitionTables(db: Database): Promise<CompetitionTable[]> {
  const published = await db
    .select({
      id: competitions.id,
      slug: competitions.slug,
      name: competitions.name,
      shortName: competitions.shortName,
      kind: competitions.kind,
      season: competitions.season,
      asOf: competitions.standingsAsOf,
      source: competitions.standingsSource,
      isDemo: competitions.isDemo,
    })
    .from(competitions)
    .where(eq(competitions.standingsStatus, "published"))
    .orderBy(desc(competitions.standingsAsOf), asc(competitions.name))
    .limit(MAX_TABLES);
  if (published.length === 0) return [];

  const rows = await db
    .select()
    .from(competitionStandings)
    .where(
      inArray(
        competitionStandings.competitionId,
        published.map((competition) => competition.id),
      ),
    )
    .orderBy(asc(competitionStandings.position), asc(competitionStandings.teamName))
    .limit(MAX_TABLES * MAX_TABLE_ROWS);

  return published.flatMap((competition) => {
    const tableRows = rows
      .filter((row) => row.competitionId === competition.id)
      .slice(0, MAX_TABLE_ROWS)
      .map((row) => ({
        position: row.position,
        teamName: row.teamName,
        isGoldenQueens: row.isGoldenQueens,
        played: row.played,
        won: row.won,
        drawn: row.drawn,
        lost: row.lost,
        goalsFor: row.goalsFor,
        goalsAgainst: row.goalsAgainst,
        goalDifference: row.goalsFor - row.goalsAgainst,
        points: row.points,
        note: row.note,
      }));
    if (tableRows.length === 0 || !competition.asOf) return [];
    return [
      {
        competition: {
          slug: competition.slug,
          name: competition.name,
          shortName: competition.shortName,
          kind: competition.kind,
          season: competition.season,
        },
        asOf: competition.asOf,
        source: competition.source,
        isDemo: competition.isDemo,
        rows: tableRows,
      },
    ];
  });
}

import { formatMonthHeading, toClubIsoDate } from "@/lib/format";
import type { FixtureEventKind, MatchdayRole } from "./match-detail";
import type { CompetitionKind, FixtureSummary, VenueSide } from "./repository";

/**
 * How a fixture is presented. Pure functions only: safe in server and client
 * components, and the single place the display rules live.
 */

export const CLUB_TEAM_NAME = "Golden Queens";

export type MatchState = "upcoming" | "live" | "awaiting_result" | "result" | "postponed" | "cancelled";

export function matchState(fixture: Pick<FixtureSummary, "status" | "isPast">): MatchState {
  switch (fixture.status) {
    case "completed":
      return "result";
    case "postponed":
      return "postponed";
    case "cancelled":
      return "cancelled";
    case "live":
      return fixture.isPast ? "awaiting_result" : "live";
    case "scheduled":
      return fixture.isPast ? "awaiting_result" : "upcoming";
  }
}

/**
 * Which list a match belongs to, matching the split in the repository:
 * completed matches, and unplayed ones past the live window (unless
 * postponed), are results; everything else is an upcoming fixture.
 */
export function isResultsListed(fixture: Pick<FixtureSummary, "status" | "isPast">): boolean {
  return fixture.status === "completed" || (fixture.status !== "postponed" && fixture.isPast);
}

export const MATCH_STATE_LABELS: Record<MatchState, string> = {
  upcoming: "Upcoming",
  live: "Live",
  awaiting_result: "Result to follow",
  result: "Full time",
  postponed: "Postponed",
  cancelled: "Cancelled",
};

type ScoreFields = Pick<FixtureSummary, "status" | "goalsFor" | "goalsAgainst">;

/** A score is shown only once entered, for a live or completed match: never an invented 0-0. */
export function hasScore(fixture: ScoreFields): boolean {
  return (
    (fixture.status === "completed" || fixture.status === "live") &&
    fixture.goalsFor != null &&
    fixture.goalsAgainst != null
  );
}

export type MatchOutcome = "win" | "draw" | "loss";

export const OUTCOME_LABELS: Record<MatchOutcome, string> = { win: "Win", draw: "Draw", loss: "Loss" };

/** Golden Queens' result in a completed match. */
export function matchOutcome(fixture: ScoreFields): MatchOutcome | null {
  if (fixture.status !== "completed" || fixture.goalsFor == null || fixture.goalsAgainst == null) return null;
  if (fixture.goalsFor > fixture.goalsAgainst) return "win";
  return fixture.goalsFor < fixture.goalsAgainst ? "loss" : "draw";
}

export interface MatchSide {
  name: string;
  isClub: boolean;
  goals: number | null;
}

/**
 * The two teams in written order, home team first. Away fixtures list the
 * opponent first; at a neutral venue Golden Queens is listed first.
 */
export function matchSides(
  fixture: Pick<FixtureSummary, "venueSide" | "opponentName" | "goalsFor" | "goalsAgainst">,
): { home: MatchSide; away: MatchSide } {
  const club: MatchSide = { name: CLUB_TEAM_NAME, isClub: true, goals: fixture.goalsFor };
  const opponent: MatchSide = { name: fixture.opponentName, isClub: false, goals: fixture.goalsAgainst };
  return fixture.venueSide === "away" ? { home: opponent, away: club } : { home: club, away: opponent };
}

/** "Golden Queens v Accra Ladies" */
export function matchTitle(fixture: Pick<FixtureSummary, "venueSide" | "opponentName">): string {
  const { home, away } = matchSides({ ...fixture, goalsFor: null, goalsAgainst: null });
  return `${home.name} v ${away.name}`;
}

/** "Regional League · Matchday 3", or "" when neither is known. */
export function competitionLine(fixture: Pick<FixtureSummary, "competition" | "round">): string {
  return [fixture.competition?.name, fixture.round].filter(Boolean).join(" · ");
}

export const COMPETITION_KIND_LABELS: Record<CompetitionKind, string> = {
  league: "League",
  cup: "Cup",
  tournament: "Tournament",
  friendly: "Friendly",
};

export const VENUE_SIDE_LABELS: Record<VenueSide, string> = {
  home: "Home",
  away: "Away",
  neutral: "Neutral venue",
};

export const EVENT_LABELS: Record<FixtureEventKind, string> = {
  goal: "Goal",
  own_goal: "Own goal",
  penalty_goal: "Penalty goal",
  yellow_card: "Yellow card",
  red_card: "Red card",
  substitution: "Substitution",
  note: "Note",
};

export const MATCHDAY_ROLE_LABELS: Record<MatchdayRole, string> = {
  starter: "Starting line-up",
  substitute: "Substitutes",
};

/** "45+2'", "90'", or "" for an untimed event. */
export function formatMinute(minute: number | null, addedTime: number | null): string {
  if (minute == null) return "";
  return addedTime ? `${minute}+${addedTime}'` : `${minute}'`;
}

export interface MonthGroup<T> {
  key: string;
  label: string;
  items: T[];
}

/** Consecutive matches in the same calendar month (club time zone), keeping the given order. */
export function groupByMonth<T extends { kickoffAt: Date }>(items: readonly T[]): MonthGroup<T>[] {
  return items.reduce<MonthGroup<T>[]>((groups, item) => {
    const label = formatMonthHeading(item.kickoffAt);
    const last = groups.at(-1);
    if (last && last.label === label) {
      return [...groups.slice(0, -1), { ...last, items: [...last.items, item] }];
    }
    // A machine key ("2026-12-0"), safe inside element ids.
    const key = `${toClubIsoDate(item.kickoffAt).slice(0, 7)}-${groups.length}`;
    return [...groups, { key, label, items: [item] }];
  }, []);
}

/**
 * Date formatting for public pages. Matches are shown in the club's own time
 * zone (Ghana, GMT all year) so server and browser always agree.
 */

export const CLUB_TIME_ZONE = "Africa/Accra";
const LOCALE = "en-GB";

const matchDay = new Intl.DateTimeFormat(LOCALE, {
  weekday: "short",
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: CLUB_TIME_ZONE,
});

const kickoffTime = new Intl.DateTimeFormat(LOCALE, {
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
  timeZone: CLUB_TIME_ZONE,
});

const longDate = new Intl.DateTimeFormat(LOCALE, {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: CLUB_TIME_ZONE,
});

export interface MatchDayParts {
  weekday: string;
  day: string;
  month: string;
  year: string;
}

/** { weekday: "Sat", day: "23", month: "Jan", year: "2027" } in the club's time zone. */
export function matchDayParts(date: Date): MatchDayParts {
  const parts = matchDay.formatToParts(date);
  const part = (type: Intl.DateTimeFormatPartTypes) => parts.find((p) => p.type === type)?.value ?? "";
  return { weekday: part("weekday"), day: part("day"), month: part("month"), year: part("year") };
}

/** "Sat 23 Jan 2027", assembled from parts so ICU punctuation differences never leak in. */
export function formatMatchDay(date: Date): string {
  const { weekday, day, month, year } = matchDayParts(date);
  return `${weekday} ${day} ${month} ${year}`;
}

const calendarDate = new Intl.DateTimeFormat("en-CA", {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  timeZone: CLUB_TIME_ZONE,
});

/** "2027-01-23": the calendar date in the club's time zone. */
export function toClubIsoDate(date: Date): string {
  const parts = calendarDate.formatToParts(date);
  const part = (type: Intl.DateTimeFormatPartTypes) => parts.find((p) => p.type === type)?.value ?? "";
  return `${part("year")}-${part("month")}-${part("day")}`;
}

const monthHeading = new Intl.DateTimeFormat(LOCALE, { month: "long", year: "numeric", timeZone: CLUB_TIME_ZONE });

/** "January 2027", for grouping matches by month. */
export function formatMonthHeading(date: Date): string {
  return monthHeading.format(date);
}

/** "15:00 GMT", or "Time TBC" when the kickoff time is not yet confirmed. */
export function formatKickoffTime(date: Date, timeTbc: boolean): string {
  return timeTbc ? "Time TBC" : `${kickoffTime.format(date)} GMT`;
}

/** "23 January 2027" */
export function formatLongDate(date: Date): string {
  return longDate.format(date);
}

const monthName = new Intl.DateTimeFormat(LOCALE, { month: "long", timeZone: "UTC" });

/** "March 2026", or just "2026" when only the year is known. */
export function formatMilestoneDate(year: number, month: number | null): string {
  if (month == null) return String(year);
  return `${monthName.format(new Date(Date.UTC(year, month - 1, 1)))} ${year}`;
}

/** Machine-readable `<time dateTime>` value for a year or year-month ("2026", "2026-03"). */
export function toMilestoneDateTime(year: number, month: number | null): string {
  return month == null ? String(year) : `${year}-${String(month).padStart(2, "0")}`;
}

/**
 * "March 2026" from an ISO calendar date ("2026-03-14"), for dates where the
 * day adds nothing (a player joining the club). Null when the value is not a date.
 */
export function formatMonthYear(isoDate: string): string | null {
  const match = /^(\d{4})-(\d{2})-\d{2}$/.exec(isoDate);
  if (!match) return null;
  const month = Number(match[2]);
  if (month < 1 || month > 12) return null;
  return formatMilestoneDate(Number(match[1]), month);
}

/** Machine-readable value for <time dateTime>. */
export function toIsoString(date: Date): string {
  return date.toISOString();
}

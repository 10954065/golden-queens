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

/** "Sat 23 Jan 2027" — assembled from parts so ICU punctuation differences never leak in. */
export function formatMatchDay(date: Date): string {
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    matchDay.formatToParts(date).find((p) => p.type === type)?.value ?? "";
  return `${part("weekday")} ${part("day")} ${part("month")} ${part("year")}`;
}

/** "15:00 GMT", or "Time TBC" when the kickoff time is not yet confirmed. */
export function formatKickoffTime(date: Date, timeTbc: boolean): string {
  return timeTbc ? "Time TBC" : `${kickoffTime.format(date)} GMT`;
}

/** "23 January 2027" */
export function formatLongDate(date: Date): string {
  return longDate.format(date);
}

/** Machine-readable value for <time dateTime>. */
export function toIsoString(date: Date): string {
  return date.toISOString();
}

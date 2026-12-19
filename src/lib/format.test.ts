import { describe, expect, it } from "vitest";
import {
  formatKickoffTime,
  formatLongDate,
  formatMatchDay,
  formatMilestoneDate,
  formatMonthHeading,
  formatMonthYear,
  matchDayParts,
  toClubIsoDate,
  toIsoString,
  toMilestoneDateTime,
} from "./format";

describe("date formatting", () => {
  // 23:30 UTC on 31 Dec is still 31 Dec in Accra (GMT, no daylight saving).
  const lateKickoff = new Date("2026-12-31T23:30:00Z");

  it("formats match days in the club time zone", () => {
    expect(formatMatchDay(lateKickoff)).toBe("Thu 31 Dec 2026");
  });

  it("formats kickoff times as 24-hour GMT or TBC", () => {
    expect(formatKickoffTime(lateKickoff, false)).toBe("23:30 GMT");
    expect(formatKickoffTime(lateKickoff, true)).toBe("Time TBC");
  });

  it("formats long dates and ISO values", () => {
    expect(formatLongDate(lateKickoff)).toBe("31 December 2026");
    expect(toIsoString(lateKickoff)).toBe("2026-12-31T23:30:00.000Z");
  });

  it("splits match days into parts for date blocks", () => {
    expect(matchDayParts(lateKickoff)).toEqual({ weekday: "Thu", day: "31", month: "Dec", year: "2026" });
  });

  it("gives month headings and calendar dates in the club time zone", () => {
    expect(formatMonthHeading(lateKickoff)).toBe("December 2026");
    expect(toClubIsoDate(lateKickoff)).toBe("2026-12-31");
    expect(toClubIsoDate(new Date("2027-01-05T00:15:00Z"))).toBe("2027-01-05");
  });
});

describe("milestone dates", () => {
  it("shows the year alone when the month is unknown", () => {
    expect(formatMilestoneDate(2026, null)).toBe("2026");
    expect(toMilestoneDateTime(2026, null)).toBe("2026");
  });

  it("shows the month name and a zero-padded machine value when known", () => {
    expect(formatMilestoneDate(2026, 3)).toBe("March 2026");
    expect(formatMilestoneDate(2027, 12)).toBe("December 2027");
    expect(toMilestoneDateTime(2026, 3)).toBe("2026-03");
  });
});

describe("formatMonthYear", () => {
  it("shows the month and year of a calendar date", () => {
    expect(formatMonthYear("2026-03-14")).toBe("March 2026");
  });

  it("rejects values that are not calendar dates", () => {
    expect(formatMonthYear("2026-13-01")).toBeNull();
    expect(formatMonthYear("March 2026")).toBeNull();
    expect(formatMonthYear("2026-03")).toBeNull();
  });
});

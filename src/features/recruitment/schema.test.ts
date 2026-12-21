import { describe, expect, it } from "vitest";
import {
  ageOn,
  isIsoDate,
  normalisePhone,
  parseApplication,
  readApplicationForm,
  type ApplicationFormValues,
} from "./schema";

const NOW = new Date("2026-12-20T12:00:00Z");

/** A parent applying for a 12-year-old. */
const byGuardian: ApplicationFormValues = {
  completedBy: "guardian",
  firstName: "Akosua",
  lastName: "Owusu",
  dateOfBirth: "2014-03-14",
  area: "Tema, Community 25",
  experienceLevel: "new_to_football",
  guardianName: "Efua Owusu",
  guardianRelationship: "mother",
  guardianPhone: "024 123 4567",
  guardianEmail: "Efua@Example.org ",
  consentDataProcessing: "on",
  consentSafeguarding: "on",
};

/** A 22-year-old applying for herself. */
const byPlayer: ApplicationFormValues = {
  completedBy: "player",
  firstName: "Abena",
  lastName: "Mensah",
  dateOfBirth: "2004-07-01",
  area: "Accra",
  experienceLevel: "club",
  preferredPosition: "unsure",
  playerPhone: "+233 24 765 4321",
  playerEmail: "",
  consentDataProcessing: "on",
  consentSafeguarding: "on",
};

function errorsFor(values: ApplicationFormValues, now: Date = NOW) {
  const result = parseApplication(values, now);
  if (result.success) throw new Error("expected validation to fail");
  return result.fieldErrors;
}

function dataFor(values: ApplicationFormValues, now: Date = NOW) {
  const result = parseApplication(values, now);
  if (!result.success) throw new Error(`expected a valid application: ${JSON.stringify(result.fieldErrors)}`);
  return result.data;
}

describe("parseApplication", () => {
  it("accepts a parent's application for a child and keeps only the parent as contact", () => {
    const data = dataFor({ ...byGuardian, playerPhone: "0200000000", playerEmail: "child@example.org" });

    expect(data.completedBy).toBe("guardian");
    expect(data.guardian).toEqual({
      name: "Efua Owusu",
      relationship: "mother",
      phone: "0241234567",
      email: "efua@example.org",
    });
    expect(data.playerPhone).toBeNull();
    expect(data.playerEmail).toBeNull();
    expect(data.area).toBe("Tema, Community 25");
  });

  it("accepts an adult applying for herself and stores blank answers as null", () => {
    const data = dataFor({ ...byPlayer, guardianName: "Ignored Person", currentClub: "  ", experience: "" });

    expect(data.guardian).toBeNull();
    expect(data.playerPhone).toBe("+233247654321");
    expect(data.playerEmail).toBeNull();
    expect(data.preferredPosition).toBeNull();
    expect(data.currentClub).toBeNull();
    expect(data.experience).toBeNull();
    expect(data.educationStatus).toBeNull();
    expect(data.howHeard).toBeNull();
  });

  it("asks a player under 18 to apply with a parent or guardian", () => {
    const errors = errorsFor({ ...byPlayer, dateOfBirth: "2010-05-05" });

    expect(errors.completedBy).toMatch(/under 18 need a parent or guardian/);
  });

  it("asks a player aged 18 or over to give her own consent", () => {
    const errors = errorsFor({ ...byGuardian, dateOfBirth: "2000-01-01" });

    expect(errors.completedBy).toMatch(/18 or over give their own consent/);
  });

  it("points a child to a guardian without asking for her own phone number", () => {
    const errors = errorsFor({ ...byPlayer, dateOfBirth: "2012-03-03", playerPhone: "" });

    expect(errors.completedBy).toMatch(/under 18 need a parent or guardian/);
    expect(errors.playerPhone).toBeUndefined();
  });

  it("does not ask for guardian details when the player is an adult", () => {
    const errors = errorsFor({ ...byGuardian, dateOfBirth: "2000-01-01", guardianName: "", guardianPhone: "" });

    expect(Object.keys(errors)).toEqual(["completedBy"]);
  });

  it("treats the 18th birthday as adult from the start of that day in Ghana", () => {
    const justAfterMidnight = new Date("2026-12-20T00:05:00Z");

    expect(dataFor({ ...byPlayer, dateOfBirth: "2008-12-20" }, justAfterMidnight).completedBy).toBe("player");
    expect(errorsFor({ ...byPlayer, dateOfBirth: "2008-12-21" }, justAfterMidnight).completedBy).toBeDefined();
  });

  it("requires the parent or guardian's details on that route", () => {
    const errors = errorsFor({ ...byGuardian, guardianName: "", guardianRelationship: "", guardianPhone: " " });

    expect(Object.keys(errors).sort()).toEqual(["guardianName", "guardianPhone", "guardianRelationship"]);
  });

  it("requires the player's own phone when she applies for herself", () => {
    expect(errorsFor({ ...byPlayer, playerPhone: "" }).playerPhone).toBe("Enter the player's phone number.");
  });

  it("ignores half-filled fields from the section that was not chosen", () => {
    const data = dataFor({ ...byPlayer, guardianPhone: "not a number", guardianEmail: "nope" });
    expect(data.guardian).toBeNull();

    const fromGuardian = dataFor({ ...byGuardian, playerPhone: "abc", playerEmail: "broken@" });
    expect(fromGuardian.playerPhone).toBeNull();
  });

  it("reports every missing answer at once", () => {
    const errors = errorsFor({});

    expect(Object.keys(errors).sort()).toEqual([
      "area",
      "completedBy",
      "consentDataProcessing",
      "consentSafeguarding",
      "dateOfBirth",
      "experienceLevel",
      "firstName",
      "lastName",
    ]);
  });

  it("rejects future, mistyped and impossible dates of birth", () => {
    expect(errorsFor({ ...byGuardian, dateOfBirth: "2027-01-01" }).dateOfBirth).toMatch(/future/);
    expect(errorsFor({ ...byPlayer, dateOfBirth: "1926-01-01" }).dateOfBirth).toMatch(/mistyped/);
    expect(errorsFor({ ...byGuardian, dateOfBirth: "2024-06-01" }).dateOfBirth).toMatch(/mistyped/);
    expect(errorsFor({ ...byGuardian, dateOfBirth: "2014-02-30" }).dateOfBirth).toMatch(/day, month and year/);
    expect(errorsFor({ ...byGuardian, dateOfBirth: "14/03/2014" }).dateOfBirth).toMatch(/day, month and year/);
  });

  it("accepts names in any script with hyphens and apostrophes, and nothing else", () => {
    expect(dataFor({ ...byGuardian, firstName: "Ama-Serwaa", lastName: "O’Neil" }).lastName).toBe("O’Neil");
    expect(dataFor({ ...byGuardian, firstName: "Zoë", lastName: "Nana  Ama" }).lastName).toBe("Nana Ama");
    expect(errorsFor({ ...byGuardian, firstName: "Ama123" }).firstName).toMatch(/Use letters/);
    expect(errorsFor({ ...byGuardian, lastName: "<script>" }).lastName).toMatch(/Use letters/);
    expect(errorsFor({ ...byGuardian, firstName: "A".repeat(61) }).firstName).toMatch(/under 60/);
  });

  it("only accepts the listed choices", () => {
    const errors = errorsFor({ ...byGuardian, preferredPosition: "captain", howHeard: "radio", experienceLevel: "pro" });

    expect(errors.preferredPosition).toBe("Choose one of the options listed.");
    expect(errors.howHeard).toBe("Choose one of the options listed.");
    expect(errors.experienceLevel).toMatch(/best describes/);
  });

  it("keeps optional choices and longer answers within their limits", () => {
    const data = dataFor({
      ...byGuardian,
      preferredPosition: "goalkeeper",
      educationStatus: "basic",
      howHeard: "school",
      experience: "Plays at break time.\n\n\n\nLoves goalkeeping.  \n",
    });
    expect(data.preferredPosition).toBe("goalkeeper");
    expect(data.educationStatus).toBe("basic");
    expect(data.experience).toBe("Plays at break time.\n\nLoves goalkeeping.");

    expect(errorsFor({ ...byGuardian, aboutPlayer: "x".repeat(1001) }).aboutPlayer).toMatch(/under 1000/);
    expect(errorsFor({ ...byGuardian, area: "x".repeat(81) }).area).toMatch(/under 80/);
  });

  it("checks email addresses and both consents", () => {
    const errors = errorsFor({
      ...byGuardian,
      guardianEmail: "efua@",
      consentDataProcessing: "",
      consentSafeguarding: "yes",
    });

    expect(errors.guardianEmail).toMatch(/valid email/);
    expect(errors.consentDataProcessing).toMatch(/agree/);
    expect(errors.consentSafeguarding).toMatch(/confirm/);
  });
});

describe("normalisePhone", () => {
  it.each([
    ["024 123 4567", "0241234567"],
    ["+233 (0)24-123-4567", "+2330241234567"],
    ["+44 7700 900123", "+447700900123"],
  ])("normalises %s", (input, expected) => {
    expect(normalisePhone(input)).toBe(expected);
  });

  it.each(["12345", "call me", "024 123 4567 ext 2", "+1234567890123456"])("rejects %s", (input) => {
    expect(normalisePhone(input)).toBeNull();
  });
});

describe("dates", () => {
  it("validates real calendar dates", () => {
    expect(isIsoDate("2012-02-29")).toBe(true);
    expect(isIsoDate("2013-02-29")).toBe(false);
    expect(isIsoDate("2013-13-01")).toBe(false);
  });

  it("counts whole years, with a leap-day birthday arriving on 1 March", () => {
    expect(ageOn("2008-02-29", "2026-02-28")).toBe(17);
    expect(ageOn("2008-02-29", "2026-03-01")).toBe(18);
    expect(ageOn("2014-03-14", "2026-12-20")).toBe(12);
  });
});

describe("readApplicationForm", () => {
  it("keeps known fields only, without control characters or Windows line endings", () => {
    const formData = new FormData();
    formData.set("firstName", "Ak\u0000osua\u0007");
    formData.set("aboutPlayer", "Line one\r\nLine two\tend");
    formData.set("isAdmin", "true");
    formData.set("area", "x".repeat(5000));

    const values = readApplicationForm(formData);

    expect(values.firstName).toBe("Akosua");
    expect(values.aboutPlayer).toBe("Line one\nLine two\tend");
    expect(values.area).toHaveLength(4000);
    expect(values).not.toHaveProperty("isAdmin");
    expect(values).not.toHaveProperty("lastName");
  });

  it("removes invisible direction overrides and zero-width spaces, keeping joiners scripts need", () => {
    const formData = new FormData();
    formData.set("area", "Tema‮52 ytinummoC‬");
    formData.set("experience", "School​ team﻿ ⁦captain⁩");
    formData.set("aboutPlayer", "Loves the game \u{1F469}‍\u{1F467}");

    const values = readApplicationForm(formData);

    expect(values.area).toBe("Tema52 ytinummoC");
    expect(values.experience).toBe("School team captain");
    expect(values.aboutPlayer).toBe("Loves the game \u{1F469}‍\u{1F467}");
  });
});

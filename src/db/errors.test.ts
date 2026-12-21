import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createTestDb, type TestDatabase } from "@/test/db";
import { describeDbError, isUniqueViolation, pgErrorInfo } from "./errors";
import { academyApplications } from "./schema";

let testDb: TestDatabase;

beforeAll(async () => {
  testDb = await createTestDb();
});

afterAll(async () => {
  await testDb.close();
});

const application = {
  reference: "GQ-ERRS-0001",
  firstName: "Private",
  lastName: "Person",
  dateOfBirth: "1999-01-01",
  phone: "+233555000111",
  area: "Accra",
  consentGivenBy: "applicant",
  consentDataProcessing: true,
  consentSafeguarding: true,
  consentedAt: new Date("2026-12-01T10:00:00Z"),
};

async function caught(run: () => Promise<unknown>): Promise<unknown> {
  try {
    await run();
  } catch (error) {
    return error;
  }
  throw new Error("expected the query to fail");
}

describe("database errors", () => {
  it("recognises a unique violation by constraint, through the Drizzle wrapper", async () => {
    await testDb.db.insert(academyApplications).values(application);
    const error = await caught(() => testDb.db.insert(academyApplications).values(application));

    expect(isUniqueViolation(error, "academy_applications_reference_key")).toBe(true);
    expect(isUniqueViolation(error, "some_other_key")).toBe(false);
    expect(pgErrorInfo(error)).toEqual({ code: "23505", constraint: "academy_applications_reference_key" });
  });

  it("describes a CHECK violation without quoting the row", async () => {
    const error = await caught(() =>
      testDb.db
        .insert(academyApplications)
        .values({ ...application, reference: "GQ-ERRS-0002", consentSafeguarding: false }),
    );

    const summary = describeDbError(error);
    expect(summary).toBe("postgres 23514 (academy_applications_consent_check)");
    expect(summary).not.toMatch(/Private|Person|555000111/);
  });

  it("names non-database errors by type and system code only", () => {
    const network = Object.assign(new Error("connect ECONNREFUSED 127.0.0.1:5446"), { code: "ECONNREFUSED" });
    const wrapped = new Error("Failed query: insert ... params: Private,Person", { cause: network });

    expect(describeDbError(wrapped)).toBe("Error ECONNREFUSED");
    expect(describeDbError(new TypeError("bad value Private"))).toBe("TypeError");
    expect(describeDbError("not an error")).toBe("UnknownError");
    expect(pgErrorInfo(wrapped)).toBeNull();
  });
});

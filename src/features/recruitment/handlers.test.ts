import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { academyApplications, rateLimits } from "@/db/schema";
import type { MailMessage, MailResult, Mailer } from "@/lib/mail/mailer";
import { createTestDb, type TestDatabase } from "@/test/db";
import {
  ACK_EMAIL_LIMIT,
  APPLY_CONTACT_LIMIT,
  APPLY_GLOBAL_LIMIT,
  APPLY_IP_LIMIT,
  processApplication,
  type RecruitmentDeps,
} from "./handlers";
import { REFERENCE_PATTERN } from "./reference";
import type { ApplicationInput } from "./schema";

const SECRET = "test-secret-that-is-long-enough-for-hkdf-000";
const SITE = new URL("https://goldenqueens.example");
const NOW = new Date("2026-12-20T14:30:00Z");
const CLUB_INBOX = "club@goldenqueens.example";

let testDb: TestDatabase;

const byGuardian: ApplicationInput = {
  completedBy: "guardian",
  firstName: "Akosua",
  lastName: "Owusu",
  dateOfBirth: "2014-03-14",
  area: "Tema",
  educationStatus: "basic",
  preferredPosition: "goalkeeper",
  experienceLevel: "school_team",
  currentClub: null,
  experience: "Plays for her school.",
  aboutPlayer: null,
  howHeard: "school",
  playerPhone: null,
  playerEmail: null,
  guardian: { name: "Efua Owusu", relationship: "mother", phone: "0241234567", email: "efua@example.org" },
};

const byPlayer: ApplicationInput = {
  ...byGuardian,
  completedBy: "player",
  firstName: "Abena",
  lastName: "Mensah",
  dateOfBirth: "2004-07-01",
  playerPhone: "+233247654321",
  playerEmail: "abena@example.org",
  guardian: null,
};

function fakeMailer(result: MailResult = { status: "sent", id: "email_1" }) {
  const sent: MailMessage[] = [];
  const mailer: Mailer = {
    send: vi.fn(async (message: MailMessage) => {
      sent.push(message);
      return result;
    }),
  };
  return { mailer, sent };
}

function deps(mailer: Mailer, overrides: Partial<RecruitmentDeps> = {}): RecruitmentDeps {
  return {
    db: testDb.db,
    secret: SECRET,
    siteUrl: SITE,
    mailer,
    clubInbox: CLUB_INBOX,
    clientIp: "203.0.113.7",
    now: NOW,
    ...overrides,
  };
}

/** A different contact number per call, so only the limit under test applies. */
function withPhone(input: ApplicationInput, index: number): ApplicationInput {
  const phone = `02400000${String(index).padStart(2, "0")}`;
  return input.guardian ? { ...input, guardian: { ...input.guardian, phone } } : { ...input, playerPhone: phone };
}

beforeAll(async () => {
  testDb = await createTestDb();
});

afterAll(async () => {
  await testDb.close();
});

beforeEach(async () => {
  await testDb.db.delete(academyApplications);
  await testDb.db.delete(rateLimits);
  vi.restoreAllMocks();
});

describe("processApplication", () => {
  it("stores a parent's application with the parent as the only contact", async () => {
    const { mailer } = fakeMailer();

    const result = await processApplication(deps(mailer), byGuardian);

    expect(result.ok).toBe(true);
    const [row] = await testDb.db.select().from(academyApplications);
    expect(row).toMatchObject({
      reference: result.ok ? result.reference : "",
      status: "received",
      firstName: "Akosua",
      dateOfBirth: "2014-03-14",
      phone: null,
      email: null,
      experienceLevel: "school_team",
      preferredPosition: "goalkeeper",
      guardianName: "Efua Owusu",
      guardianRelationship: "mother",
      guardianPhone: "0241234567",
      consentGivenBy: "guardian",
      consentDataProcessing: true,
      consentSafeguarding: true,
      consentPhotography: false,
    });
    expect(row?.reference).toMatch(REFERENCE_PATTERN);
    expect(row?.consentedAt).toEqual(NOW);
    expect(row?.ipHash).toMatch(/^[\w-]{32}$/);
    expect(row?.ipHash).not.toContain("203.0.113.7");
  });

  it("acknowledges to the parent and tells the club, with no personal details in either email", async () => {
    const { mailer, sent } = fakeMailer();

    const result = await processApplication(deps(mailer), byGuardian);
    const reference = result.ok ? result.reference : "";

    expect(sent.map((message) => message.to).sort()).toEqual([CLUB_INBOX, "efua@example.org"]);
    const acknowledgement = sent.find((message) => message.to === "efua@example.org");
    const notification = sent.find((message) => message.to === CLUB_INBOX);
    expect(acknowledgement?.text).toContain(reference);
    expect(acknowledgement?.text).toContain("does not guarantee selection");
    expect(acknowledgement?.idempotencyKey).toBe(`application-ack:${reference}`);
    expect(notification?.text).toContain(reference);
    expect(notification?.text).toContain("parent or guardian, so the player is under 18");
    expect(notification?.text).toContain("20 December 2026 at 14:30");
    for (const message of sent) {
      expect(`${message.subject} ${message.text} ${message.html}`).not.toMatch(/Akosua|Owusu|Efua|0241234567|Tema/);
    }
  });

  it("acknowledges an adult player at her own address", async () => {
    const { mailer, sent } = fakeMailer();

    await processApplication(deps(mailer, { clubInbox: null }), byPlayer);

    expect(sent.map((message) => message.to)).toEqual(["abena@example.org"]);
    const [row] = await testDb.db.select().from(academyApplications);
    expect(row).toMatchObject({ consentGivenBy: "applicant", phone: "+233247654321", guardianName: null });
  });

  it("sends nothing when there is no email address and no club inbox", async () => {
    const { mailer, sent } = fakeMailer();
    const noEmail = { ...byGuardian, guardian: { ...byGuardian.guardian!, email: null } };

    const result = await processApplication(deps(mailer, { clubInbox: null }), noEmail);

    expect(result.ok).toBe(true);
    expect(sent).toHaveLength(0);
  });

  it(`stops after ${APPLY_IP_LIMIT.limit} applications an hour from one network`, async () => {
    const { mailer } = fakeMailer();
    for (let index = 0; index < APPLY_IP_LIMIT.limit; index += 1) {
      expect((await processApplication(deps(mailer), withPhone(byGuardian, index))).ok).toBe(true);
    }

    const blocked = await processApplication(deps(mailer), withPhone(byGuardian, 99));

    expect(blocked).toEqual({ ok: false, reason: "rate_limited" });
    expect(await testDb.db.$count(academyApplications)).toBe(APPLY_IP_LIMIT.limit);
  });

  it(`stops after ${APPLY_CONTACT_LIMIT.limit} applications a day for one number, however it is written`, async () => {
    const { mailer } = fakeMailer();
    const formats = ["0241234567", "+233241234567", "+233 24 123 4567", "024-123-4567", "0241234567"];
    for (const [index, phone] of formats.entries()) {
      const input = { ...byGuardian, guardian: { ...byGuardian.guardian!, phone } };
      expect((await processApplication(deps(mailer, { clientIp: `198.51.100.${index}` }), input)).ok).toBe(true);
    }

    const blocked = await processApplication(deps(mailer, { clientIp: null }), byGuardian);

    expect(blocked).toEqual({ ok: false, reason: "rate_limited" });
  });

  it(`stops all applications after ${APPLY_GLOBAL_LIMIT.limit} an hour, whatever the network or number`, async () => {
    const { mailer } = fakeMailer();
    const quiet = { clubInbox: null };
    for (let index = 0; index < APPLY_GLOBAL_LIMIT.limit; index += 1) {
      const input = { ...byGuardian, guardian: { ...byGuardian.guardian!, email: null, phone: `020${String(index).padStart(7, "0")}` } };
      const ip = `10.0.${Math.floor(index / 250)}.${index % 250}`;
      expect((await processApplication(deps(mailer, { ...quiet, clientIp: ip }), input)).ok).toBe(true);
    }

    const blocked = await processApplication(deps(mailer, { ...quiet, clientIp: "192.0.2.1" }), withPhone(byPlayer, 1));

    expect(blocked).toEqual({ ok: false, reason: "rate_limited" });
    expect(await testDb.db.$count(academyApplications)).toBe(APPLY_GLOBAL_LIMIT.limit);
  });

  it("counts plus-tagged and dotted Gmail variants as one inbox for acknowledgements", async () => {
    const { mailer, sent } = fakeMailer();
    const variants = ["efua.owusu+1@gmail.com", "EfuaOwusu@googlemail.com", "e.f.u.a.owusu+x@Gmail.com", "efuaowusu@gmail.com"];
    for (const [index, email] of variants.entries()) {
      const input = { ...withPhone(byGuardian, index), guardian: { ...withPhone(byGuardian, index).guardian!, email } };
      expect((await processApplication(deps(mailer, { clubInbox: null, clientIp: null }), input)).ok).toBe(true);
    }

    expect(sent).toHaveLength(ACK_EMAIL_LIMIT.limit);
  });

  it(`stores further applications but stops acknowledging after ${ACK_EMAIL_LIMIT.limit} to one address`, async () => {
    const { mailer, sent } = fakeMailer();
    for (let index = 0; index <= ACK_EMAIL_LIMIT.limit; index += 1) {
      const result = await processApplication(deps(mailer, { clubInbox: null, clientIp: null }), withPhone(byGuardian, index));
      expect(result.ok).toBe(true);
    }

    expect(await testDb.db.$count(academyApplications)).toBe(ACK_EMAIL_LIMIT.limit + 1);
    expect(sent).toHaveLength(ACK_EMAIL_LIMIT.limit);
  });

  it("keeps the application when email fails, and logs no address", async () => {
    const errors = vi.spyOn(console, "error").mockImplementation(() => {});
    const { mailer } = fakeMailer({ status: "failed", error: "Resend responded 422: invalid to efua@example.org" });

    const result = await processApplication(deps(mailer), byGuardian);

    expect(result.ok).toBe(true);
    expect(await testDb.db.$count(academyApplications)).toBe(1);
    const logged = errors.mock.calls.flat().join(" ");
    expect(logged).toContain("Resend responded 422");
    expect(logged).not.toContain("efua@example.org");
  });

  it("keeps the application when the mailer throws", async () => {
    const errors = vi.spyOn(console, "error").mockImplementation(() => {});
    const mailer: Mailer = { send: vi.fn().mockRejectedValue(new Error("socket hang up for efua@example.org")) };

    const result = await processApplication(deps(mailer), byGuardian);

    expect(result.ok).toBe(true);
    expect(errors).toHaveBeenCalledWith("[recruitment] acknowledgement failed: Error");
    expect(errors.mock.calls.flat().join(" ")).not.toContain("efua@example.org");
  });

  it("retries a reference that is already taken", async () => {
    const { mailer } = fakeMailer();
    const references = ["GQ-AAAA-AAAA", "GQ-AAAA-AAAA", "GQ-BBBB-BBBB"];
    const createReference = () => references.shift() ?? "GQ-ZZZZ-ZZZZ";

    await processApplication(deps(mailer, { createReference }), withPhone(byGuardian, 1));
    const second = await processApplication(deps(mailer, { createReference }), withPhone(byGuardian, 2));

    expect(second).toEqual({ ok: true, reference: "GQ-BBBB-BBBB" });
  });

  it("gives up after repeated reference collisions", async () => {
    const { mailer } = fakeMailer();
    const createReference = () => "GQ-CCCC-CCCC";
    await processApplication(deps(mailer, { createReference }), withPhone(byGuardian, 1));

    await expect(processApplication(deps(mailer, { createReference }), withPhone(byGuardian, 2))).rejects.toThrow();
  });
});

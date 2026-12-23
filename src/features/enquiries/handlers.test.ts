import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { contactMessages, partnershipEnquiries, rateLimits } from "@/db/schema";
import type { MailMessage, MailResult, Mailer } from "@/lib/mail/mailer";
import { createTestDb, type TestDatabase } from "@/test/db";
import {
  CONTACT_LIMITS,
  ENQUIRY_ACK_EMAIL_LIMIT,
  PARTNERSHIP_LIMITS,
  processContactMessage,
  processPartnershipEnquiry,
  type EnquiryDeps,
} from "./handlers";
import { CONTACT_REFERENCE_PATTERN, PARTNERSHIP_REFERENCE_PATTERN } from "./reference";
import type { ContactInput, PartnershipInput } from "./schema";

const SECRET = "test-secret-that-is-long-enough-for-hkdf-000";
const SITE = new URL("https://goldenqueens.example");
const NOW = new Date("2026-12-20T14:30:00Z");
const CLUB_INBOX = "club@goldenqueens.example";

let testDb: TestDatabase;

const message: ContactInput = {
  name: "Ama Boateng",
  email: "ama@example.org",
  phone: "0241234567",
  topic: "media",
  subject: "A photo on the media page",
  message: "Please remove the photo of my daughter from the training gallery.",
};

const enquiry: PartnershipInput = {
  partnerType: "business",
  organisation: "Accra Sports Supplies",
  contactName: "Kwame Asante",
  roleTitle: "Marketing Manager",
  email: "kwame@accrasports.example",
  phone: "+233201234567",
  website: "https://accrasports.example/",
  interests: ["kit_equipment", "community"],
  message: "We would like to talk about supplying training kit for the season.",
};

const PERSONAL = /Ama|Boateng|ama@example|0241234567|daughter|Kwame|Asante|Accra Sports|accrasports|Marketing|training kit/;

function fakeMailer(result: MailResult = { status: "sent", id: "email_1" }) {
  const sent: MailMessage[] = [];
  const mailer: Mailer = {
    send: vi.fn(async (mail: MailMessage) => {
      sent.push(mail);
      return result;
    }),
  };
  return { mailer, sent };
}

function deps(mailer: Mailer, overrides: Partial<EnquiryDeps> = {}): EnquiryDeps {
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

/** A different sender per call, so only the limit under test applies. */
const fromSender = <Input extends { email: string }>(input: Input, index: number): Input => ({
  ...input,
  email: `sender${index}@example.org`,
});

beforeAll(async () => {
  testDb = await createTestDb();
});

afterAll(async () => {
  await testDb.close();
});

beforeEach(async () => {
  await testDb.db.delete(contactMessages);
  await testDb.db.delete(partnershipEnquiries);
  await testDb.db.delete(rateLimits);
  vi.restoreAllMocks();
});

describe("processContactMessage", () => {
  it("stores the message under a GQC reference with a hashed IP", async () => {
    const { mailer } = fakeMailer();

    const result = await processContactMessage(deps(mailer), message);

    expect(result.ok).toBe(true);
    const [row] = await testDb.db.select().from(contactMessages);
    expect(row).toMatchObject({ ...message, status: "new", reference: result.ok ? result.reference : "" });
    expect(row?.reference).toMatch(CONTACT_REFERENCE_PATTERN);
    expect(row?.ipHash).toMatch(/^[\w-]{32}$/);
    expect(row?.ipHash).not.toContain("203.0.113.7");
  });

  it("acknowledges the sender and tells the club the topic, with nothing typed into the form in either email", async () => {
    const { mailer, sent } = fakeMailer();

    const result = await processContactMessage(deps(mailer), message);
    const reference = result.ok ? result.reference : "";

    expect(sent.map((mail) => mail.to).sort()).toEqual(["ama@example.org", CLUB_INBOX]);
    const acknowledgement = sent.find((mail) => mail.to === "ama@example.org");
    const notification = sent.find((mail) => mail.to === CLUB_INBOX);
    expect(acknowledgement?.subject).toBe(`Your message to Golden Queens SC (${reference})`);
    expect(acknowledgement?.idempotencyKey).toBe(`contact-ack:${reference}`);
    expect(notification?.subject).toBe(`New contact message ${reference}`);
    expect(notification?.text).toContain("Topic: Photos, videos and consent.");
    expect(notification?.text).toContain("20 December 2026 at 14:30");
    expect(notification?.idempotencyKey).toBe(`contact-notify:${reference}`);
    for (const mail of sent) {
      expect(`${mail.subject} ${mail.text} ${mail.html}`).not.toMatch(PERSONAL);
    }
  });

  it("sends only the acknowledgement when no club inbox is set", async () => {
    const { mailer, sent } = fakeMailer();

    await processContactMessage(deps(mailer, { clubInbox: null }), message);

    expect(sent.map((mail) => mail.to)).toEqual(["ama@example.org"]);
  });

  it(`stops after ${CONTACT_LIMITS.ip.limit} messages an hour from one network`, async () => {
    const { mailer } = fakeMailer();
    for (let index = 0; index < CONTACT_LIMITS.ip.limit; index += 1) {
      expect((await processContactMessage(deps(mailer), fromSender(message, index))).ok).toBe(true);
    }

    const blocked = await processContactMessage(deps(mailer), fromSender(message, 99));

    expect(blocked).toEqual({ ok: false, reason: "rate_limited" });
    expect(await testDb.db.$count(contactMessages)).toBe(CONTACT_LIMITS.ip.limit);
  });

  it(`stops after ${CONTACT_LIMITS.sender.limit} messages a day from one inbox, however the address is written`, async () => {
    const { mailer } = fakeMailer();
    const variants = [
      "ama.boateng@gmail.com",
      "AmaBoateng+gq@gmail.com",
      "a.m.a.boateng@googlemail.com",
      "amaboateng@gmail.com",
      "ama.boateng+x@gmail.com",
    ];
    for (const [index, email] of variants.entries()) {
      const result = await processContactMessage(deps(mailer, { clientIp: `198.51.100.${index}` }), { ...message, email });
      expect(result.ok).toBe(true);
    }

    const blocked = await processContactMessage(deps(mailer, { clientIp: null }), { ...message, email: "amaboateng@gmail.com" });

    expect(blocked).toEqual({ ok: false, reason: "rate_limited" });
  });

  it("keeps the message when email fails, and logs no address", async () => {
    const errors = vi.spyOn(console, "error").mockImplementation(() => {});
    const { mailer } = fakeMailer({ status: "failed", error: "Resend responded 422: invalid to ama@example.org" });

    const result = await processContactMessage(deps(mailer), message);

    expect(result.ok).toBe(true);
    expect(await testDb.db.$count(contactMessages)).toBe(1);
    const logged = errors.mock.calls.flat().join(" ");
    expect(logged).toContain("[contact] acknowledgement for GQC-");
    expect(logged).toContain("Resend responded 422");
    expect(logged).not.toContain("ama@example.org");
  });

  it("keeps the message when the mailer throws", async () => {
    const errors = vi.spyOn(console, "error").mockImplementation(() => {});
    const mailer: Mailer = { send: vi.fn().mockRejectedValue(new Error("socket hang up for ama@example.org")) };

    const result = await processContactMessage(deps(mailer), message);

    expect(result.ok).toBe(true);
    expect(errors).toHaveBeenCalledWith("[contact] acknowledgement failed: Error");
    expect(errors).toHaveBeenCalledWith("[contact] club notification failed: Error");
    expect(errors.mock.calls.flat().join(" ")).not.toContain("ama@example.org");
  });

  it("retries a reference that is already taken, and gives up after repeated collisions", async () => {
    const { mailer } = fakeMailer();
    const references = ["GQC-AAAA-AAAA", "GQC-AAAA-AAAA", "GQC-BBBB-BBBB"];
    const createReference = () => references.shift() ?? "GQC-AAAA-AAAA";

    await processContactMessage(deps(mailer, { createReference }), fromSender(message, 1));
    const second = await processContactMessage(deps(mailer, { createReference }), fromSender(message, 2));
    expect(second).toEqual({ ok: true, reference: "GQC-BBBB-BBBB" });

    await expect(processContactMessage(deps(mailer, { createReference }), fromSender(message, 3))).rejects.toThrow();
  });
});

describe("processPartnershipEnquiry", () => {
  it("stores the enquiry under a GQP reference", async () => {
    const { mailer } = fakeMailer();

    const result = await processPartnershipEnquiry(deps(mailer), enquiry);

    expect(result.ok).toBe(true);
    const [row] = await testDb.db.select().from(partnershipEnquiries);
    expect(row).toMatchObject({ ...enquiry, status: "new" });
    expect(row?.reference).toMatch(PARTNERSHIP_REFERENCE_PATTERN);
  });

  it("stores an individual's enquiry without an organisation", async () => {
    const { mailer } = fakeMailer();

    const result = await processPartnershipEnquiry(deps(mailer), { ...enquiry, partnerType: "individual", organisation: null });

    expect(result.ok).toBe(true);
    const [row] = await testDb.db.select().from(partnershipEnquiries);
    expect(row).toMatchObject({ partnerType: "individual", organisation: null });
  });

  it("is refused by the database when an organisation's name is missing", async () => {
    const { mailer } = fakeMailer();

    await expect(processPartnershipEnquiry(deps(mailer), { ...enquiry, organisation: null })).rejects.toThrow();
    expect(await testDb.db.$count(partnershipEnquiries)).toBe(0);
  });

  it("tells the club the kind of partner and the interests, and nothing typed into the form", async () => {
    const { mailer, sent } = fakeMailer();

    const result = await processPartnershipEnquiry(deps(mailer), enquiry);
    const reference = result.ok ? result.reference : "";

    const acknowledgement = sent.find((mail) => mail.to === enquiry.email);
    const notification = sent.find((mail) => mail.to === CLUB_INBOX);
    expect(acknowledgement?.subject).toBe(`Your enquiry to Golden Queens SC (${reference})`);
    expect(acknowledgement?.text).toContain(`${SITE.origin}/partnerships`);
    expect(acknowledgement?.idempotencyKey).toBe(`partnership-ack:${reference}`);
    expect(notification?.text).toContain("From: A business.");
    expect(notification?.text).toContain("Interested in: Kit and equipment, Community.");
    for (const mail of sent) {
      expect(`${mail.subject} ${mail.text} ${mail.html}`).not.toMatch(PERSONAL);
    }
  });

  it(`stops after ${PARTNERSHIP_LIMITS.sender.limit} enquiries a day from one address`, async () => {
    const { mailer } = fakeMailer();
    for (let index = 0; index < PARTNERSHIP_LIMITS.sender.limit; index += 1) {
      expect((await processPartnershipEnquiry(deps(mailer, { clientIp: `198.51.100.${index}` }), enquiry)).ok).toBe(true);
    }

    expect(await processPartnershipEnquiry(deps(mailer, { clientIp: null }), enquiry)).toEqual({
      ok: false,
      reason: "rate_limited",
    });
  });

  it(`stops all enquiries after ${PARTNERSHIP_LIMITS.global.limit} an hour, whatever the network or sender`, async () => {
    const { mailer } = fakeMailer();
    const quiet = { clubInbox: null };
    for (let index = 0; index < PARTNERSHIP_LIMITS.global.limit; index += 1) {
      const result = await processPartnershipEnquiry(
        deps(mailer, { ...quiet, clientIp: `10.0.0.${index}` }),
        fromSender(enquiry, index),
      );
      expect(result.ok).toBe(true);
    }

    const blocked = await processPartnershipEnquiry(
      deps(mailer, { ...quiet, clientIp: "192.0.2.1" }),
      fromSender(enquiry, 999),
    );

    expect(blocked).toEqual({ ok: false, reason: "rate_limited" });
    expect(await testDb.db.$count(partnershipEnquiries)).toBe(PARTNERSHIP_LIMITS.global.limit);
  });
});

describe("acknowledgements across both forms", () => {
  it(`stop after ${ENQUIRY_ACK_EMAIL_LIMIT.limit} a day to one inbox, while every submission is still stored`, async () => {
    const { mailer, sent } = fakeMailer();
    const quiet = { clubInbox: null, clientIp: null };
    const email = "same.person@example.org";

    await processContactMessage(deps(mailer, quiet), { ...message, email });
    await processContactMessage(deps(mailer, quiet), { ...message, email });
    await processPartnershipEnquiry(deps(mailer, quiet), { ...enquiry, email });
    await processPartnershipEnquiry(deps(mailer, quiet), { ...enquiry, email });

    expect(await testDb.db.$count(contactMessages)).toBe(2);
    expect(await testDb.db.$count(partnershipEnquiries)).toBe(2);
    expect(sent).toHaveLength(ENQUIRY_ACK_EMAIL_LIMIT.limit);
  });
});

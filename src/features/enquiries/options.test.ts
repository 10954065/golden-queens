import { describe, expect, it } from "vitest";
import { contactTopic, partnershipInterest, partnerType } from "@/db/schema/enums";
import { CONTACT_TOPICS, isContactTopic, PARTNER_TYPES, PARTNERSHIP_INTERESTS } from "./options";

describe("enquiry options", () => {
  it("offer exactly the values the database accepts, in the same order", () => {
    expect(CONTACT_TOPICS.map((topic) => topic.value)).toEqual(contactTopic.enumValues);
    expect(PARTNER_TYPES.map((type) => type.value)).toEqual(partnerType.enumValues);
    expect(PARTNERSHIP_INTERESTS.map((interest) => interest.value)).toEqual(partnershipInterest.enumValues);
  });

  it("recognise only listed topics in a link", () => {
    expect(isContactTopic("media")).toBe(true);
    expect(isContactTopic("Media")).toBe(false);
    expect(isContactTopic("")).toBe(false);
    expect(isContactTopic(["media"])).toBe(false);
    expect(isContactTopic(undefined)).toBe(false);
  });
});

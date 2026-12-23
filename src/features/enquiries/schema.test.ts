import { describe, expect, it } from "vitest";
import {
  ENQUIRY_LIMITS,
  parseContactMessage,
  parsePartnershipEnquiry,
  readContactForm,
  readPartnershipForm,
  type ContactFormValues,
  type PartnershipFormValues,
} from "./schema";

const contact: ContactFormValues = {
  name: "  Ama   Boateng ",
  email: " Ama@Example.org ",
  phone: "",
  topic: "media",
  subject: "  A photo  on the media page ",
  message: "Please remove the photo of my daughter.\n\n\n\nThank you.",
};

const business: PartnershipFormValues = {
  partnerType: "business",
  organisation: " Accra Sports Supplies ",
  contactName: "Kwame Asante",
  roleTitle: "",
  email: "kwame@accrasports.example",
  phone: "+233 20 123 4567",
  website: "accrasports.example/about",
  interests: ["kit_equipment", "community"],
  message: "We would like to talk about supplying training kit.",
};

describe("parseContactMessage", () => {
  it("tidies a valid message", () => {
    const result = parseContactMessage(contact);
    expect(result).toEqual({
      success: true,
      data: {
        name: "Ama Boateng",
        email: "ama@example.org",
        phone: null,
        topic: "media",
        subject: "A photo on the media page",
        message: "Please remove the photo of my daughter.\n\nThank you.",
      },
    });
  });

  it("keeps a phone number in one written form", () => {
    const result = parseContactMessage({ ...contact, phone: "024 123 4567" });
    expect(result.success && result.data.phone).toBe("0241234567");
  });

  it("reports one message per field when everything is missing", () => {
    const result = parseContactMessage({});
    expect(result.success).toBe(false);
    if (result.success) return;
    expect(Object.keys(result.fieldErrors).sort()).toEqual(["email", "message", "name", "subject", "topic"]);
    expect(result.fieldErrors.email).toBe("Enter an email address so we can reply.");
    expect(result.fieldErrors.topic).toBe("Choose what your message is about.");
  });

  it("refuses an unknown topic, a bad address and an overlong message", () => {
    const result = parseContactMessage({
      ...contact,
      topic: "complaints",
      email: "ama@",
      message: "x".repeat(ENQUIRY_LIMITS.message + 1),
    });
    expect(result.success).toBe(false);
    if (result.success) return;
    expect(result.fieldErrors).toMatchObject({
      topic: "Choose what your message is about.",
      email: "Enter a valid email address, like name@example.com.",
      message: `Keep this under ${ENQUIRY_LIMITS.message} characters.`,
    });
  });
});

describe("parsePartnershipEnquiry", () => {
  it("accepts a business enquiry and normalises its details", () => {
    const result = parsePartnershipEnquiry(business);
    expect(result).toEqual({
      success: true,
      data: {
        partnerType: "business",
        organisation: "Accra Sports Supplies",
        contactName: "Kwame Asante",
        roleTitle: null,
        email: "kwame@accrasports.example",
        phone: "+233201234567",
        website: "https://accrasports.example/about",
        interests: ["kit_equipment", "community"],
        message: "We would like to talk about supplying training kit.",
      },
    });
  });

  it("needs an organisation name from every partner but an individual", () => {
    const result = parsePartnershipEnquiry({ ...business, partnerType: "education", organisation: "  " });
    expect(!result.success && result.fieldErrors.organisation).toBe("Enter the name of your organisation.");
  });

  it("ignores an organisation left in the hidden field by an individual", () => {
    const result = parsePartnershipEnquiry({ ...business, partnerType: "individual", organisation: "Left over" });
    expect(result.success && result.data.organisation).toBeNull();
  });

  it("does not ask for an organisation before a partner type is chosen", () => {
    const result = parsePartnershipEnquiry({ ...business, partnerType: "", organisation: "" });
    expect(result.success).toBe(false);
    if (result.success) return;
    expect(result.fieldErrors.partnerType).toBe("Choose who the enquiry is from.");
    expect(result.fieldErrors.organisation).toBeUndefined();
  });

  it("needs at least one known interest, and counts a repeated one once", () => {
    const none = parsePartnershipEnquiry({ ...business, interests: [] });
    expect(!none.success && none.fieldErrors.interests).toMatch(/^Choose at least one way/);

    const missing = parsePartnershipEnquiry({ ...business, interests: undefined });
    expect(!missing.success && missing.fieldErrors.interests).toMatch(/^Choose at least one way/);

    const unknown = parsePartnershipEnquiry({ ...business, interests: ["naming_rights"] });
    expect(!unknown.success && unknown.fieldErrors.interests).toMatch(/^Choose at least one way/);

    const repeated = parsePartnershipEnquiry({ ...business, interests: ["education", "education", "undecided"] });
    expect(repeated.success && repeated.data.interests).toEqual(["education", "undecided"]);
  });

  it("accepts a web address with a port or a scheme written without slashes", () => {
    const cases = [
      ["accrasports.example:8443/about", "https://accrasports.example:8443/about"],
      ["http:accrasports.example", "http://accrasports.example/"],
    ] as const;
    for (const [website, expected] of cases) {
      const result = parsePartnershipEnquiry({ ...business, website });
      expect(result.success && result.data.website, website).toBe(expected);
    }
  });

  it("refuses web addresses that are not ordinary http(s) links", () => {
    for (const website of [
      "javascript:alert(1)",
      "ftp://files.example",
      "https://user:pass@example.com",
      "mailto:kwame@accrasports.example",
      "localhost",
      "localhost:3000",
      "tel:0240000000",
      "two words.com",
    ]) {
      const result = parsePartnershipEnquiry({ ...business, website });
      expect(!result.success && result.fieldErrors.website, website).toBe(
        "Enter a web address, like example.com or https://example.com.",
      );
    }
  });

  it("refuses an unknown partner type and a name with digits", () => {
    const result = parsePartnershipEnquiry({ ...business, partnerType: "sponsor", contactName: "Kwame 2" });
    expect(result.success).toBe(false);
    if (result.success) return;
    expect(result.fieldErrors.partnerType).toBe("Choose who the enquiry is from.");
    expect(result.fieldErrors.contactName).toBe("Use letters, spaces, hyphens or apostrophes in your name.");
  });
});

describe("reading the forms", () => {
  it("reads only the contact fields, cleaned of control characters", () => {
    const formData = new FormData();
    formData.set("name", "Ama\u0000 Boateng\u202E");
    formData.set("topic", "general");
    formData.set("isAdmin", "true");
    expect(readContactForm(formData)).toEqual({ name: "Ama Boateng", topic: "general" });
  });

  it("reads every ticked interest", () => {
    const formData = new FormData();
    formData.set("partnerType", "individual");
    formData.append("interests", "education");
    formData.append("interests", "community");
    expect(readPartnershipForm(formData)).toEqual({ partnerType: "individual", interests: ["education", "community"] });
  });
});

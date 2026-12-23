import { z } from "zod";
import {
  choiceValues,
  FIELD_LIMITS,
  firstIssuePerField,
  optionalLine,
  optionalPhone,
  optionalWebsite,
  personName,
  readFormList,
  readFormValues,
  requiredEmail,
  requiredLine,
  requiredParagraphs,
} from "@/lib/forms/fields";
import {
  CONTACT_TOPICS,
  INDIVIDUAL_PARTNER,
  PARTNER_TYPES,
  PARTNERSHIP_INTERESTS,
  type ContactTopic,
  type PartnershipInterest,
  type PartnerType,
} from "./options";

/**
 * Validation for the contact form and the partnership enquiry form, shared
 * by the browser (instant feedback) and the server actions (the authority).
 * Pure: no Next.js or database imports, so it runs anywhere.
 */

export const ENQUIRY_LIMITS = { ...FIELD_LIMITS, organisation: 120, subject: 100, message: 2000 } as const;

type FieldErrors<Field extends string> = Partial<Record<Field, string>>;

export type Parsed<Input, Field extends string> =
  | { success: true; data: Input }
  | { success: false; fieldErrors: FieldErrors<Field> };

/** Every field as a string (blank when it was not sent), so a missing field reads as an empty answer. */
function rawStrings<Field extends string>(fields: readonly Field[], values: Partial<Record<Field, string>>) {
  return Object.fromEntries(fields.map((field) => [field, values[field] ?? ""]));
}

/* ---------- Contact messages ---------- */

export const CONTACT_FIELDS = ["name", "email", "phone", "topic", "subject", "message"] as const;

export type ContactField = (typeof CONTACT_FIELDS)[number];
export type ContactFieldErrors = FieldErrors<ContactField>;
/** Submitted values as strings, cleaned of control characters. */
export type ContactFormValues = Partial<Record<ContactField, string>>;

/** A validated contact message, ready to store. */
export interface ContactInput {
  name: string;
  email: string;
  phone: string | null;
  topic: ContactTopic;
  subject: string;
  message: string;
}

const contactSchema = z.object({
  name: personName("your name"),
  email: requiredEmail,
  phone: optionalPhone,
  topic: z.enum(choiceValues(CONTACT_TOPICS), { error: "Choose what your message is about." }),
  subject: requiredLine("a subject", ENQUIRY_LIMITS.subject),
  message: requiredParagraphs("your message", ENQUIRY_LIMITS.message),
});

export function readContactForm(formData: FormData): ContactFormValues {
  return readFormValues(formData, CONTACT_FIELDS);
}

export function parseContactMessage(values: ContactFormValues): Parsed<ContactInput, ContactField> {
  const result = contactSchema.safeParse(rawStrings(CONTACT_FIELDS, values));
  if (!result.success) return { success: false, fieldErrors: firstIssuePerField<ContactField>(result.error.issues) };
  return { success: true, data: result.data };
}

/* ---------- Partnership enquiries ---------- */

export const PARTNERSHIP_FIELDS = [
  "partnerType",
  "organisation",
  "contactName",
  "roleTitle",
  "email",
  "phone",
  "website",
  "interests",
  "message",
] as const;

export type PartnershipField = (typeof PARTNERSHIP_FIELDS)[number];
type PartnershipTextField = Exclude<PartnershipField, "interests">;
const PARTNERSHIP_TEXT_FIELDS = PARTNERSHIP_FIELDS.filter(
  (field): field is PartnershipTextField => field !== "interests",
);
export type PartnershipFieldErrors = FieldErrors<PartnershipField>;
/** Submitted values, cleaned of control characters; the interests are every ticked box. */
export type PartnershipFormValues = Partial<Record<PartnershipTextField, string>> & { interests?: string[] };

/** A validated partnership enquiry, ready to store. */
export interface PartnershipInput {
  partnerType: PartnerType;
  /** Null exactly when the enquiry comes from an individual. */
  organisation: string | null;
  contactName: string;
  roleTitle: string | null;
  email: string;
  phone: string | null;
  website: string | null;
  interests: PartnershipInterest[];
  message: string;
}

const INTERESTS_ERROR = "Choose at least one way you would like to work with the club, or “Not sure yet”.";

const partnershipSchema = z.object({
  partnerType: z.enum(choiceValues(PARTNER_TYPES), { error: "Choose who the enquiry is from." }),
  organisation: optionalLine(ENQUIRY_LIMITS.organisation),
  contactName: personName("your name"),
  roleTitle: optionalLine(),
  email: requiredEmail,
  phone: optionalPhone,
  website: optionalWebsite,
  interests: z
    .array(z.enum(choiceValues(PARTNERSHIP_INTERESTS), { error: INTERESTS_ERROR }), { error: INTERESTS_ERROR })
    .min(1, INTERESTS_ERROR)
    // A box ticked twice (a hand-made request) counts once.
    .transform((interests) => [...new Set(interests)]),
  message: requiredParagraphs("a short description of what you have in mind", ENQUIRY_LIMITS.message),
});

export function readPartnershipForm(formData: FormData): PartnershipFormValues {
  return { ...readFormValues(formData, PARTNERSHIP_TEXT_FIELDS), interests: readFormList(formData, "interests") };
}

export function parsePartnershipEnquiry(values: PartnershipFormValues): Parsed<PartnershipInput, PartnershipField> {
  const isIndividual = values.partnerType === INDIVIDUAL_PARTNER;
  const raw = {
    ...rawStrings(PARTNERSHIP_TEXT_FIELDS, values),
    // An individual names no organisation, so a value left in the hidden field is ignored.
    organisation: isIndividual ? "" : (values.organisation ?? ""),
    interests: values.interests ?? [],
  };

  const result = partnershipSchema.safeParse(raw);
  const fieldErrors: PartnershipFieldErrors = result.success
    ? {}
    : firstIssuePerField<PartnershipField>(result.error.issues);
  // Known only once a partner type is chosen: every kind of partner but an individual names its organisation.
  const needsOrganisation = !isIndividual && PARTNER_TYPES.some((type) => type.value === values.partnerType);
  if (needsOrganisation && !raw.organisation.trim() && !fieldErrors.organisation) {
    fieldErrors.organisation = "Enter the name of your organisation.";
  }

  if (!result.success || Object.keys(fieldErrors).length > 0) return { success: false, fieldErrors };
  return { success: true, data: result.data };
}

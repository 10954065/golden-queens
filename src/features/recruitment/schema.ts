import { z } from "zod";
import {
  FIELD_LIMITS,
  firstIssuePerField,
  optionalChoice,
  optionalEmail,
  optionalLine,
  optionalName,
  optionalParagraphs,
  optionalPhone,
  personName,
  readFormValues,
  requiredLine,
} from "@/lib/forms/fields";
import { toClubIsoDate } from "@/lib/format";
import {
  choiceValues,
  COMPLETED_BY,
  EDUCATION_STATUSES,
  EXPERIENCE_LEVELS,
  GUARDIAN_RELATIONSHIPS,
  HOW_HEARD,
  POSITION_CHOICES,
  type CompletedBy,
  type EducationStatus,
  type ExperienceLevel,
  type GuardianRelationship,
  type HowHeard,
  type PositionChoice,
} from "./options";

/**
 * Validation for the player application form, shared by the browser (instant
 * feedback) and the server action (the authority). Pure: no Next.js or
 * database imports, so it runs anywhere.
 */

/** Players this age or older consent for themselves; younger players apply through a parent or guardian. */
export const ADULT_AGE = 18;
/**
 * Sanity bounds that catch a mistyped year. They are not an age policy: which
 * ages the programme takes is for the club to decide and publish.
 */
const MIN_PLAUSIBLE_AGE = 4;
const MAX_PLAUSIBLE_AGE = 60;

export const LIMITS = FIELD_LIMITS;

export { normalisePhone } from "@/lib/forms/fields";

export const APPLICATION_FIELDS = [
  "completedBy",
  "firstName",
  "lastName",
  "dateOfBirth",
  "area",
  "educationStatus",
  "preferredPosition",
  "experienceLevel",
  "currentClub",
  "experience",
  "playerPhone",
  "playerEmail",
  "guardianName",
  "guardianRelationship",
  "guardianPhone",
  "guardianEmail",
  "aboutPlayer",
  "howHeard",
  "consentDataProcessing",
  "consentSafeguarding",
] as const;

export type ApplicationField = (typeof APPLICATION_FIELDS)[number];
export type ApplicationFieldErrors = Partial<Record<ApplicationField, string>>;
/** Submitted values as strings (a ticked box posts "on"), cleaned of control characters. */
export type ApplicationFormValues = Partial<Record<ApplicationField, string>>;

const CHECKBOX_FIELDS: ReadonlySet<ApplicationField> = new Set(["consentDataProcessing", "consentSafeguarding"]);
const PLAYER_CONTACT_FIELDS: readonly ApplicationField[] = ["playerPhone", "playerEmail"];
const GUARDIAN_FIELDS: readonly ApplicationField[] = [
  "guardianName",
  "guardianRelationship",
  "guardianPhone",
  "guardianEmail",
];

export interface GuardianDetails {
  name: string;
  relationship: GuardianRelationship;
  phone: string;
  email: string | null;
}

/** A validated application, ready to store. */
export interface ApplicationInput {
  completedBy: CompletedBy;
  firstName: string;
  lastName: string;
  /** YYYY-MM-DD. */
  dateOfBirth: string;
  area: string;
  educationStatus: EducationStatus | null;
  preferredPosition: Exclude<PositionChoice, "unsure"> | null;
  experienceLevel: ExperienceLevel;
  currentClub: string | null;
  experience: string | null;
  aboutPlayer: string | null;
  howHeard: HowHeard | null;
  /** The player's own contact details: collected only when she completes the form herself. */
  playerPhone: string | null;
  playerEmail: string | null;
  /** Present exactly when a parent or guardian completes the form. */
  guardian: GuardianDetails | null;
}

export type ParsedApplication =
  | { success: true; data: ApplicationInput }
  | { success: false; fieldErrors: ApplicationFieldErrors };

/* ---------- Reading the form ---------- */

/** Reads the known fields from a submission; anything else in the form is ignored. */
export function readApplicationForm(formData: FormData): ApplicationFormValues {
  return readFormValues(formData, APPLICATION_FIELDS);
}

/* ---------- Field rules ---------- */

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/** A real calendar date written as YYYY-MM-DD (rejects 2012-02-30). */
export function isIsoDate(value: string): boolean {
  if (!ISO_DATE.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number) as [number, number, number];
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

/** Whole years between two YYYY-MM-DD dates: a birthday counts from the day itself. */
export function ageOn(dateOfBirth: string, today: string): number {
  const [birthYear, birthMonth, birthDay] = dateOfBirth.split("-").map(Number) as [number, number, number];
  const [year, month, day] = today.split("-").map(Number) as [number, number, number];
  const hadBirthday = month > birthMonth || (month === birthMonth && day >= birthDay);
  return year - birthYear - (hadBirthday ? 0 : 1);
}

const fieldsSchema = z.object({
  completedBy: z.enum(choiceValues(COMPLETED_BY), { error: "Choose who is completing this form." }),
  firstName: personName("the player's first name"),
  lastName: personName("the player's last name"),
  dateOfBirth: z
    .string()
    .trim()
    .min(1, "Enter the player's date of birth.")
    .refine(isIsoDate, { error: "Enter the date of birth as day, month and year, for example 14 March 2012." }),
  area: requiredLine("the town or area where the player lives"),
  educationStatus: optionalChoice(EDUCATION_STATUSES),
  preferredPosition: optionalChoice(POSITION_CHOICES).transform((value) => (value === "unsure" ? null : value)),
  experienceLevel: z.enum(choiceValues(EXPERIENCE_LEVELS), {
    error: "Choose the option that best describes the player's football so far.",
  }),
  currentClub: optionalLine(),
  experience: optionalParagraphs(),
  playerPhone: optionalPhone,
  playerEmail: optionalEmail,
  guardianName: optionalName("the parent or guardian's name"),
  guardianRelationship: optionalChoice(GUARDIAN_RELATIONSHIPS),
  guardianPhone: optionalPhone,
  guardianEmail: optionalEmail,
  aboutPlayer: optionalParagraphs(),
  howHeard: optionalChoice(HOW_HEARD),
  consentDataProcessing: z.literal(true, {
    error: "Please agree to the club using this information to consider the application.",
  }),
  consentSafeguarding: z.literal(true, {
    error: "Please confirm the information is true and that you have read how the club looks after players.",
  }),
});

/* ---------- Rules across fields ---------- */

/** Age against who is completing the form, and the contact details each route needs. */
function checkAcrossFields(values: ApplicationFormValues, today: string): ApplicationFieldErrors {
  const completedBy = values.completedBy;
  const dateOfBirth = values.dateOfBirth?.trim() ?? "";
  const isBlank = (field: ApplicationField) => !values[field]?.trim();
  const errors: ApplicationFieldErrors = {};

  if (isIsoDate(dateOfBirth)) {
    const age = ageOn(dateOfBirth, today);
    if (dateOfBirth > today) {
      errors.dateOfBirth = "The date of birth cannot be in the future.";
    } else if (age < MIN_PLAUSIBLE_AGE || age > MAX_PLAUSIBLE_AGE) {
      errors.dateOfBirth = "Check the year of birth: it looks mistyped.";
    } else if (completedBy === "player" && age < ADULT_AGE) {
      errors.completedBy =
        "Players under 18 need a parent or guardian to complete this form. Please ask them to fill it in with you.";
    } else if (completedBy === "guardian" && age >= ADULT_AGE) {
      errors.completedBy =
        "Players aged 18 or over give their own consent. Choose “I am the player” and give the player's own contact details.";
    }
  }

  // On the wrong route for the player's age, the contact questions for that route are moot:
  // a child is not asked for her own number, and an adult is not asked for a guardian.
  if (errors.completedBy) return errors;

  if (completedBy === "player" && isBlank("playerPhone")) {
    errors.playerPhone = "Enter the player's phone number.";
  }
  if (completedBy === "guardian") {
    if (isBlank("guardianName")) errors.guardianName = "Enter the parent or guardian's name.";
    if (isBlank("guardianRelationship")) errors.guardianRelationship = "Choose how you are related to the player.";
    if (isBlank("guardianPhone")) errors.guardianPhone = "Enter the parent or guardian's phone number.";
  }
  return errors;
}

/** Fields for the route not taken are ignored, so a hidden section can never block a submission. */
function fieldsToIgnore(completedBy: string | undefined): readonly ApplicationField[] {
  if (completedBy === "player") return GUARDIAN_FIELDS;
  if (completedBy === "guardian") return PLAYER_CONTACT_FIELDS;
  return [];
}

type ParsedFields = z.output<typeof fieldsSchema>;

function toInput(data: ParsedFields): ApplicationInput {
  const byGuardian = data.completedBy === "guardian";
  return {
    completedBy: data.completedBy,
    firstName: data.firstName,
    lastName: data.lastName,
    dateOfBirth: data.dateOfBirth,
    area: data.area,
    educationStatus: data.educationStatus,
    preferredPosition: data.preferredPosition,
    experienceLevel: data.experienceLevel,
    currentClub: data.currentClub,
    experience: data.experience,
    aboutPlayer: data.aboutPlayer,
    howHeard: data.howHeard,
    playerPhone: byGuardian ? null : data.playerPhone,
    playerEmail: byGuardian ? null : data.playerEmail,
    // checkAcrossFields guarantees name, relationship and phone on this route.
    guardian:
      byGuardian && data.guardianName && data.guardianRelationship && data.guardianPhone
        ? {
            name: data.guardianName,
            relationship: data.guardianRelationship,
            phone: data.guardianPhone,
            email: data.guardianEmail,
          }
        : null,
  };
}

/**
 * Validates a submission. `now` decides the player's age, using the calendar
 * date in Ghana. Every problem is reported at once, one message per field.
 */
export function parseApplication(values: ApplicationFormValues, now: Date): ParsedApplication {
  const ignored = new Set(fieldsToIgnore(values.completedBy));
  const raw = Object.fromEntries(
    APPLICATION_FIELDS.map((field) => {
      if (CHECKBOX_FIELDS.has(field)) return [field, values[field] === "on"];
      return [field, ignored.has(field) ? "" : (values[field] ?? "")];
    }),
  );

  // Ignored fields were blanked above, so neither step can report an error for them.
  const result = fieldsSchema.safeParse(raw);
  const fieldErrors: ApplicationFieldErrors = {
    ...checkAcrossFields(values, toClubIsoDate(now)),
    ...(result.success ? {} : firstIssuePerField<ApplicationField>(result.error.issues)),
  };

  if (!result.success || Object.keys(fieldErrors).length > 0) return { success: false, fieldErrors };
  return { success: true, data: toInput(result.data) };
}

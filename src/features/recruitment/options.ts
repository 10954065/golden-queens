/**
 * Choices offered on the player application form (/join). The values are what
 * the database stores; the labels are what families see on the form and what
 * the admin area shows. Shared by the form, its validation and the emails, so
 * a choice is only ever defined here.
 */

export interface Choice<Value extends string> {
  value: Value;
  label: string;
}

/** Who fills in the form decides who consents: the player herself (18 or over) or a parent or guardian. */
export const COMPLETED_BY = [
  { value: "player", label: "I am the player", hint: "For players aged 18 or over." },
  { value: "guardian", label: "I am the player's parent or guardian", hint: "Required for players under 18." },
] as const satisfies readonly (Choice<string> & { hint: string })[];

export const EXPERIENCE_LEVELS = [
  { value: "new_to_football", label: "New to football" },
  { value: "informal", label: "Plays for fun with friends or family" },
  { value: "school_team", label: "Plays for a school team" },
  { value: "club", label: "Has played for a club or academy" },
] as const satisfies readonly Choice<string>[];

/** "unsure" is a form choice only: it is stored as no preference. */
export const POSITION_CHOICES = [
  { value: "goalkeeper", label: "Goalkeeper" },
  { value: "defender", label: "Defender" },
  { value: "midfielder", label: "Midfielder" },
  { value: "forward", label: "Forward" },
  { value: "unsure", label: "Not sure yet" },
] as const satisfies readonly Choice<string>[];

export const GUARDIAN_RELATIONSHIPS = [
  { value: "mother", label: "Mother" },
  { value: "father", label: "Father" },
  { value: "grandparent", label: "Grandparent" },
  { value: "aunt_uncle", label: "Aunt or uncle" },
  { value: "sibling", label: "Older brother or sister" },
  { value: "legal_guardian", label: "Legal guardian" },
  { value: "other", label: "Other family member or carer" },
] as const satisfies readonly Choice<string>[];

export const EDUCATION_STATUSES = [
  { value: "basic", label: "Basic school (primary or JHS)" },
  { value: "shs", label: "Senior high school" },
  { value: "tertiary", label: "College or university" },
  { value: "working", label: "Working" },
  { value: "not_in_education", label: "Not in school or work at the moment" },
] as const satisfies readonly Choice<string>[];

export const HOW_HEARD = [
  { value: "friend_family", label: "A friend or family member" },
  { value: "school", label: "School" },
  { value: "social_media", label: "Social media" },
  { value: "club_activity", label: "At a match or training session" },
  { value: "other", label: "Somewhere else" },
] as const satisfies readonly Choice<string>[];

type ValuesOf<T extends readonly { value: string }[]> = T[number]["value"];

export type CompletedBy = ValuesOf<typeof COMPLETED_BY>;
export type ExperienceLevel = ValuesOf<typeof EXPERIENCE_LEVELS>;
export type PositionChoice = ValuesOf<typeof POSITION_CHOICES>;
export type GuardianRelationship = ValuesOf<typeof GUARDIAN_RELATIONSHIPS>;
export type EducationStatus = ValuesOf<typeof EDUCATION_STATUSES>;
export type HowHeard = ValuesOf<typeof HOW_HEARD>;

/** The values of a choice list, as the non-empty tuple z.enum expects. */
export function choiceValues<T extends readonly [{ value: string }, ...{ value: string }[]]>(
  choices: T,
): [ValuesOf<T>, ...ValuesOf<T>[]] {
  return choices.map((choice) => choice.value) as [ValuesOf<T>, ...ValuesOf<T>[]];
}

/** The label for a stored value, or null for an unknown or empty one. */
export function choiceLabel(choices: readonly Choice<string>[], value: string | null | undefined): string | null {
  return choices.find((choice) => choice.value === value)?.label ?? null;
}

import type { Choice } from "@/lib/forms/fields";

/**
 * Choices offered on the contact form (/contact) and the partnership enquiry
 * form (/partnerships). The values are what the database stores (each list
 * matches a Postgres enum, checked in options.test.ts); the labels are what
 * people see on the forms and what the admin area and club emails show.
 */

type ValuesOf<T extends readonly { value: string }[]> = T[number]["value"];
type HintedChoice = Choice<string> & { hint?: string };

export const CONTACT_TOPICS = [
  { value: "general", label: "A general question" },
  {
    value: "joining",
    label: "Joining the club",
    hint: "Questions about playing for Golden Queens. To apply, use the player application.",
  },
  {
    value: "partnership",
    label: "Partnership or sponsorship",
    hint: "The partnerships page has its own enquiry form, with room for more detail.",
  },
  {
    value: "media",
    label: "Photos, videos and consent",
    hint: "Including a request for a photo or video to be removed.",
  },
  { value: "press", label: "Press and interviews" },
  { value: "other", label: "Something else" },
] as const satisfies readonly HintedChoice[];

/** The kinds of partner the club welcomes. */
export const PARTNER_TYPES = [
  { value: "business", label: "A business", hint: "Companies, brands and local enterprises." },
  { value: "organisation", label: "An organisation", hint: "Foundations, charities, NGOs and community groups." },
  { value: "education", label: "An educational institution", hint: "Schools, colleges and universities." },
  { value: "healthcare", label: "A healthcare provider", hint: "Clinics, hospitals and health or wellbeing services." },
  { value: "individual", label: "An individual", hint: "Supporting the club in a personal capacity." },
  { value: "football", label: "A football stakeholder", hint: "Clubs, academies, associations and coaches." },
] as const satisfies readonly HintedChoice[];

/** Ways of working together; an enquiry chooses one or more. */
export const PARTNERSHIP_INTERESTS = [
  { value: "club_sponsorship", label: "Club sponsorship", hint: "Backing the club and its long-term development." },
  { value: "player_development", label: "Player development", hint: "Coaching, training and the pathway for young players." },
  { value: "education", label: "Education", hint: "Schooling, learning and opportunities beyond the pitch." },
  { value: "health_welfare", label: "Health and welfare", hint: "Medical, nutrition and wellbeing support for players." },
  { value: "kit_equipment", label: "Kit and equipment", hint: "Kit, training equipment and matchday essentials." },
  { value: "community", label: "Community", hint: "Programmes and events that connect football with the community." },
  { value: "football", label: "Football partnerships", hint: "Working with clubs, academies and football bodies." },
  { value: "undecided", label: "Not sure yet", hint: "Happy to talk through how we could work together." },
] as const satisfies readonly HintedChoice[];

export type ContactTopic = ValuesOf<typeof CONTACT_TOPICS>;
export type PartnerType = ValuesOf<typeof PARTNER_TYPES>;
export type PartnershipInterest = ValuesOf<typeof PARTNERSHIP_INTERESTS>;

/** The one partner type that does not name an organisation. */
export const INDIVIDUAL_PARTNER: PartnerType = "individual";

/** For a topic chosen in a link (/contact?topic=media): only a listed topic is used. */
export function isContactTopic(value: unknown): value is ContactTopic {
  return typeof value === "string" && CONTACT_TOPICS.some((topic) => topic.value === value);
}

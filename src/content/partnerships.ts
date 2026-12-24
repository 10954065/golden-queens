import type { PartnershipInterest } from "@/features/enquiries/options";
import type { PhotoSlug } from "@/lib/photos";

/*
 * Copy for /partnerships. Every claim comes from the club backstory, and the
 * club's aims are presented as aims. Nothing here names a partner, a sponsor,
 * a package or a programme that does not exist. Sponsors the club has
 * confirmed are listed in content/sponsors.ts; any other partner is added
 * only once an agreement is in place.
 */

/** "Partnerships founded on shared objectives, clear responsibilities and long-term value." */
export const partnershipPrinciples = ["Shared objectives", "Clear responsibilities", "Long-term value"] as const;

export const partnershipVision =
  "Golden Queens' long-term vision is to become a respected women's football institution in Ghana, known for developing talented players and contributing positively to the growth of the women's game.";

export const partnershipApproach =
  "The club believes sustainable progress comes from planning, consistency and investment in people. It is building its facilities, coaching structures, player-care systems and long-term partnerships together, and welcomes partners who share a commitment to girls' development and women's sport.";

export interface PartnershipPillar {
  key: "womens-football" | "youth" | "community" | "education" | "welfare";
  title: string;
  body: string;
  photo: PhotoSlug;
}

/** What a partnership supports: the areas named in the brief, described from the backstory. */
export const partnershipPillars: readonly PartnershipPillar[] = [
  {
    key: "womens-football",
    title: "Supporting women's football",
    body: "Golden Queens was founded to contribute to a stronger future for women's football in Ghana, one that begins with patient grassroots development. Partners help build that future from the ground up.",
    photo: "match-duel",
  },
  {
    key: "youth",
    title: "Youth development",
    body: "Girls, beginners included, learn the technical, physical, tactical and social sides of the game in a structured, progressive way that respects their age and experience.",
    photo: "cone-drill",
  },
  {
    key: "community",
    title: "Community impact",
    body: "The club aims to stay connected to its community and to create positive opportunities through football, bringing players, coaches, families and partners together.",
    photo: "high-five",
  },
  {
    key: "education",
    title: "Education",
    body: "Football and education are central to the club's purpose. Players are encouraged to value education, character and responsibility, on the pitch and beyond it.",
    photo: "group-session",
  },
  {
    key: "welfare",
    title: "Player welfare",
    body: "Welfare and personal growth are treated as essential parts of the journey, so young players feel safe, valued, supported and motivated to improve.",
    photo: "stretching",
  },
];

/** Starting points for a conversation, one per way of working together on the enquiry form. */
export const partnershipOpportunities: Record<Exclude<PartnershipInterest, "undecided">, string> = {
  club_sponsorship:
    "Back Golden Queens as a whole while the club builds its teams, coaching structures and facilities for the long term.",
  player_development:
    "Support the coaching, training and pathway that take girls from their first steps in football towards senior competition.",
  education: "Help players grow beyond the pitch through schooling, learning and opportunities that last after football.",
  health_welfare:
    "Bring medical, nutrition, physiotherapy or wellbeing expertise that helps keep young players safe and healthy.",
  kit_equipment: "Provide the kit, training equipment and matchday essentials a growing squad needs.",
  community: "Create programmes and events that connect the club with families and the wider community.",
  football: "Work with the club as a fellow club, academy, association or coach, sharing knowledge and opportunities to play.",
};

export interface ProcessStep {
  title: string;
  body: string;
}

/** How a partnership comes together. No timescales: the club has not published any. */
export const partnershipProcess: readonly ProcessStep[] = [
  { title: "Send an enquiry", body: "Tell us who you are and what you have in mind, using the form on this page." },
  {
    title: "Start a conversation",
    body: "The club reads every enquiry and replies to talk through your aims and how they fit its own.",
  },
  {
    title: "Shape it together",
    body: "Agree shared objectives and clear responsibilities, so both sides know what the partnership will do.",
  },
  { title: "Grow over time", body: "Review the partnership together and build on it as the club develops." },
];

export const partnershipChecklist = [
  "Who you are, or the organisation you represent.",
  "The ways you would like to work with the club.",
  "A few lines about your idea. Nothing needs to be final.",
] as const;

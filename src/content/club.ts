import { siteConfig, type ClubValue } from "@/config/site";

/**
 * Copy for the club pages (/club and /club/philosophy), taken from the official
 * backstory (assets-source/Golden_Queens_SC_Backstory.docx). Wording is the
 * backstory's own, lightly trimmed. The backstory has no formal mission
 * statement, so `mission` recasts its description of what the club is building
 * as a mission line; the club should confirm that wording before launch.
 *
 * Everything under "ambitions" is a goal the club is working towards — never
 * present it as achieved.
 */

/** The founding belief, from "Our Story". */
export const foundingBelief =
  "Girls deserve the opportunity, structure and support to grow into confident footballers and well-rounded young women.";

/** "…built on education, discipline, care and opportunity." */
export const foundations = ["Education", "Discipline", "Care", "Opportunity"] as const;

/**
 * From "Our Story": "Golden Queens is being built as a developmental environment
 * where girls can discover their potential…". Confirm the wording with the club.
 */
export const mission =
  "To build a developmental environment where girls can discover their potential, learn the game properly, develop healthy habits and understand that their ambitions matter.";

/** Verbatim from "Our Vision and Ambition". */
export const vision =
  "To become a respected women's football institution in Ghana, known for developing talented players and contributing positively to the growth of the women's game.";

/** How each value is lived, in the backstory's words. */
export const valueDetails: Record<ClubValue["key"], string> = {
  development:
    "Players are introduced to the technical, physical, tactical and social elements of the game in a structured and progressive way, with attention to their age, experience and individual development.",
  education:
    "Football and education are central to the club's purpose. Players are encouraged to value education, character and responsibility alongside their football.",
  welfare:
    "Player welfare and personal growth are treated as essential parts of the journey. The objective is an environment in which young players feel safe, valued, supported and motivated to improve.",
  unity:
    "The intention is to develop players who work together with confidence, supported by coaches, families and partners who share the same purpose.",
};

/** "…the technical, physical, tactical and social elements of the game." */
export const developmentElements = ["Technical", "Physical", "Tactical", "Social"] as const;

export interface Ambition {
  title: string;
  body: string;
}

/** Long-term ambitions from "Our Vision and Ambition" and "Partnership and Community". */
export const ambitions: readonly Ambition[] = [
  { title: "A senior women's team", body: "Establish and grow a senior women's team." },
  { title: "League progression", body: "Progress through the Ghanaian women's league structure." },
  {
    title: "A complete pathway",
    body: "Support girls from their early stages in football towards senior competition.",
  },
  {
    title: "Stronger foundations",
    body: "Develop the club's facilities, coaching structures and player-care systems.",
  },
  {
    title: "Lasting partnerships",
    body: "Build long-term partnerships founded on shared objectives, clear responsibilities and long-term value.",
  },
];

export const ambitionsPrinciple =
  "Golden Queens believes sustainable progress comes from planning, consistency and investment in people.";

/** The one milestone confirmed by the backstory; later milestones come from the database. */
export const foundingMilestone = {
  year: siteConfig.founded,
  title: "Golden Queens Sporting Club is established",
  summary:
    "Founded with a clear belief: girls deserve the opportunity, structure and support to grow into confident footballers and well-rounded young women. The club's base is Tuba Astro Turf in the Greater Accra area.",
} as const;

/** The motto's meaning, verbatim from "Our Motto". */
export const mottoMeaning = [
  "These words express the spirit of Golden Queens. We believe that meaningful progress is achieved through collective effort: players, coaches, families, partners and the wider community moving forward as one.",
  "Every player matters, every contribution counts, and together we can build something that lasts.",
] as const;

/* ---------- Football identity (/club/philosophy) ---------- */

/** "…develop players who understand the game, recognise situations, make intelligent decisions and work together with confidence." */
export const playerOutcomes = [
  "Understand the game",
  "Recognise situations",
  "Make intelligent decisions",
  "Work together with confidence",
] as const;

/** "Technical quality, coordination, movement, communication, teamwork, discipline and enjoyment…" */
export const learningElements = [
  "Technical quality",
  "Coordination",
  "Movement",
  "Communication",
  "Teamwork",
  "Discipline",
  "Enjoyment",
] as const;

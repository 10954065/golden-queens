/**
 * The club's planned 4-3-3 playing model, as an illustrative explainer. The
 * three phases come straight from the club's stated principles: press high,
 * defend collectively, build through short, purposeful passing. Positions are
 * percentages of a vertical pitch (x across, y down; Golden Queens attack up).
 */

export type PhaseKey = "build" | "press" | "defend";
export type RoleKey = "gk" | "cb" | "fb" | "six" | "eight" | "winger" | "nine";

export interface FormationPhase {
  key: PhaseKey;
  label: string;
  principle: string;
  description: string;
}

export interface FormationRole {
  title: string;
  summary: string;
}

export interface FormationSlot {
  id: string;
  /** Short marker text, e.g. "LB". */
  short: string;
  /** Accessible position name, e.g. "Left back". */
  name: string;
  role: RoleKey;
  positions: Record<PhaseKey, readonly [x: number, y: number]>;
}

export const FORMATION_PHASES: readonly FormationPhase[] = [
  {
    key: "build",
    label: "Build",
    principle: "Build through short, purposeful passing",
    description:
      "Centre-backs split, full-backs push on and the midfield offers short angles, so the ball moves forward with control and intent.",
  },
  {
    key: "press",
    label: "Press",
    principle: "Press high",
    description:
      "The front three lead a coordinated press, with midfield and full-backs stepping up to win the ball back close to the opponent's goal.",
  },
  {
    key: "defend",
    label: "Defend",
    principle: "Defend collectively",
    description:
      "When the press is passed, the team drops into a compact shape and moves as one unit, protecting the centre of the pitch.",
  },
];

export const FORMATION_ROLES: Record<RoleKey, FormationRole> = {
  gk: {
    title: "Goalkeeper",
    summary: "The last line of defence and the first line of attack: starts play short and organises the back line.",
  },
  cb: {
    title: "Centre-back",
    summary: "Protects the space behind and splits wide in possession to begin short, purposeful build-up.",
  },
  fb: {
    title: "Full-back",
    summary: "Gives the team width with the ball and steps up to press opposing wide players without it.",
  },
  six: {
    title: "Defensive midfielder",
    summary: "The pivot: links defence to midfield, offers short passing angles and screens the back line.",
  },
  eight: {
    title: "Central midfielder",
    summary: "Combines in tight spaces to move the ball forward and joins the press in midfield.",
  },
  winger: {
    title: "Winger",
    summary: "Stretches the pitch, attacks the space behind the defence and presses from the front.",
  },
  nine: {
    title: "Centre-forward",
    summary: "Leads the press and occupies the centre-backs, creating space for teammates to attack.",
  },
};

export const FORMATION_SLOTS: readonly FormationSlot[] = [
  { id: "gk", short: "GK", name: "Goalkeeper", role: "gk", positions: { build: [50, 92], press: [50, 84], defend: [50, 93] } },
  { id: "lcb", short: "CB", name: "Left centre-back", role: "cb", positions: { build: [33, 80], press: [36, 64], defend: [41, 80] } },
  { id: "rcb", short: "CB", name: "Right centre-back", role: "cb", positions: { build: [67, 80], press: [64, 64], defend: [59, 80] } },
  { id: "lb", short: "LB", name: "Left back", role: "fb", positions: { build: [10, 58], press: [15, 48], defend: [22, 78] } },
  { id: "rb", short: "RB", name: "Right back", role: "fb", positions: { build: [90, 58], press: [85, 48], defend: [78, 78] } },
  { id: "dm", short: "DM", name: "Defensive midfielder", role: "six", positions: { build: [50, 66], press: [50, 50], defend: [50, 69] } },
  { id: "lcm", short: "CM", name: "Left central midfielder", role: "eight", positions: { build: [31, 47], press: [34, 34], defend: [35, 63] } },
  { id: "rcm", short: "CM", name: "Right central midfielder", role: "eight", positions: { build: [69, 47], press: [66, 34], defend: [65, 63] } },
  { id: "lw", short: "LW", name: "Left winger", role: "winger", positions: { build: [12, 27], press: [24, 17], defend: [20, 53] } },
  { id: "rw", short: "RW", name: "Right winger", role: "winger", positions: { build: [88, 27], press: [76, 17], defend: [80, 53] } },
  { id: "cf", short: "CF", name: "Centre-forward", role: "nine", positions: { build: [50, 19], press: [50, 12], defend: [50, 45] } },
];

import type { PlayerPosition, SquadGroup } from "./repository";

/** Squad page order, from the back line forwards. */
export const POSITION_ORDER: readonly PlayerPosition[] = ["goalkeeper", "defender", "midfielder", "forward"];

export const POSITION_LABELS: Record<PlayerPosition, string> = {
  goalkeeper: "Goalkeeper",
  defender: "Defender",
  midfielder: "Midfielder",
  forward: "Forward",
};

/** Section and filter labels for a group of players. */
export const POSITION_GROUP_LABELS: Record<PlayerPosition, string> = {
  goalkeeper: "Goalkeepers",
  defender: "Defenders",
  midfielder: "Midfielders",
  forward: "Forwards",
};

export const SQUAD_ORDER: readonly SquadGroup[] = ["first_team", "development", "academy"];

export const SQUAD_LABELS: Record<SquadGroup, string> = {
  first_team: "First Team",
  development: "Development Squad",
  academy: "Academy",
};

/** The database allows only these values (players_foot_check). */
export const PREFERRED_FOOT_LABELS: Record<string, string> = {
  left: "Left",
  right: "Right",
  both: "Both feet",
};

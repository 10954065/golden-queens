import type { PlayerPosition, SquadGroup } from "./repository";

export const POSITION_LABELS: Record<PlayerPosition, string> = {
  goalkeeper: "Goalkeeper",
  defender: "Defender",
  midfielder: "Midfielder",
  forward: "Forward",
};

export const SQUAD_LABELS: Record<SquadGroup, string> = {
  first_team: "First Team",
  development: "Development Squad",
  academy: "Academy",
};

import type { Player } from "../domain/Player";
import type { Team } from "../domain/Team";

export interface TeamStrength {
  attack: number;
  midfield: number;
  defense: number;
  goalkeeping: number;
}

function average(
  players: Player[],
  calculator: (player: Player) => number,
): number {
  if (players.length === 0) {
    return 50;
  }

  const total = players.reduce(
    (sum, player) => sum + calculator(player),
    0,
  );

  return total / players.length;
}

export function calculateTeamStrength(
  team: Team,
): TeamStrength {
  const attackers = team.players.filter((player) =>
    ["CF", "ST", "LW", "RW", "CAM"].includes(player.position),
  );

  const midfielders = team.players.filter((player) =>
    ["CDM", "CM", "CAM"].includes(player.position),
  );

  const defenders = team.players.filter((player) =>
    ["CB", "LB", "RB", "CDM"].includes(player.position),
  );

  const goalkeeper = team.players.find(
    (player) => player.position === "GK",
  );

  return {
    attack: average(
      attackers,
      (player) =>
        player.shooting * 0.4 +
        player.dribbling * 0.25 +
        player.pace * 0.2 +
        player.composure * 0.15,
    ),

    midfield: average(
      midfielders,
      (player) =>
        player.passing * 0.45 +
        player.dribbling * 0.2 +
        player.composure * 0.2 +
        player.stamina * 0.15,
    ),

    defense: average(
      defenders,
      (player) =>
        player.defending * 0.55 +
        player.pace * 0.15 +
        player.stamina * 0.15 +
        player.composure * 0.15,
    ),

    goalkeeping: goalkeeper?.goalkeeping ?? 50,
  };
}

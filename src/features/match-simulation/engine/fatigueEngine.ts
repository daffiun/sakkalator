import type { MatchState } from "../domain/MatchState";
import type { Team } from "../domain/Team";
import { SIMULATION_CONFIG } from "./simulationConfig";

function updateTeamEnergy(
  team: Team,
  energy: Record<string, number>,
): void {
  const tacticalCost =
    SIMULATION_CONFIG.fatigue.pressingCost[team.tactic.pressing] +
    SIMULATION_CONFIG.fatigue.tempoCost[team.tactic.tempo];

  for (const player of team.players) {
    const currentEnergy = energy[player.id] ?? 100;

    const staminaResistance =
      (player.stamina / 100) *
      SIMULATION_CONFIG.fatigue.staminaResistanceScale;

    const energyLoss = Math.max(
      SIMULATION_CONFIG.fatigue.minimumLoss,
      SIMULATION_CONFIG.fatigue.baseLoss + tacticalCost - staminaResistance,
    );

    energy[player.id] = Math.max(
      0,
      currentEnergy - energyLoss,
    );
  }
}

export function updateFatigue(
  state: MatchState,
): void {
  updateTeamEnergy(
    state.homeTeam,
    state.homeEnergy,
  );

  updateTeamEnergy(
    state.awayTeam,
    state.awayEnergy,
  );
}

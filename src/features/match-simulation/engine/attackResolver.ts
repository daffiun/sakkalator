import type { MatchState } from "../domain/MatchState";
import type { Side } from "./Side";
import { RandomGenerator } from "./RandomGenerator";
import { resolveShot } from "./shotResolver";
import {
  averagePlayerEnergy,
  clamp,
  getTeam,
} from "./simulationHelpers";
import { SIMULATION_CONFIG } from "./simulationConfig";
import { calculateTeamStrength } from "./teamStrength";

export function calculateAttackProbability(
  state: MatchState,
  side: Side,
): number {
  const attackingTeam = getTeam(state, side);
  const defendingTeam = getTeam(
    state,
    side === "home" ? "away" : "home",
  );

  const attackingStrength =
    calculateTeamStrength(attackingTeam);

  const defendingStrength =
    calculateTeamStrength(defendingTeam);

  const strengthDifference =
    attackingStrength.attack -
    defendingStrength.defense;

  const averageEnergy = averagePlayerEnergy(state, side);

  return clamp(
    SIMULATION_CONFIG.attack.baseChance +
      strengthDifference * SIMULATION_CONFIG.attack.strengthDifferenceScale +
      SIMULATION_CONFIG.attack.mentalityFrequency[
        attackingTeam.tactic.mentality
      ] +
      SIMULATION_CONFIG.attack.tempoFrequency[attackingTeam.tactic.tempo] +
      SIMULATION_CONFIG.attack.passingTransition[
        attackingTeam.tactic.passingStyle
      ] +
      SIMULATION_CONFIG.attack.pressingEscape[
        defendingTeam.tactic.pressing
      ] -
      SIMULATION_CONFIG.attack.defensiveStability[
        defendingTeam.tactic.pressing
      ] +
      (averageEnergy - SIMULATION_CONFIG.attack.energyBaseline) *
        SIMULATION_CONFIG.attack.energyScale,
    SIMULATION_CONFIG.attack.minimumChance,
    SIMULATION_CONFIG.attack.maximumChance,
  );
}

export function resolveAttack(
  state: MatchState,
  side: Side,
  random: RandomGenerator,
): void {
  const attackingTeam = getTeam(state, side);
  const defendingTeam = getTeam(
    state,
    side === "home" ? "away" : "home",
  );

  const attackingStrength =
    calculateTeamStrength(attackingTeam);

  const defendingStrength =
    calculateTeamStrength(defendingTeam);

  state.events.push({
    minute: state.minute,
    type: "attack",
    teamId: attackingTeam.id,
    description: `${attackingTeam.name} membangun serangan.`,
  });

  const strengthDifference =
    attackingStrength.attack -
    defendingStrength.defense;

  const shotChance = clamp(
    SIMULATION_CONFIG.shotCreation.baseChance +
      strengthDifference *
        SIMULATION_CONFIG.shotCreation.strengthDifferenceScale +
      SIMULATION_CONFIG.shotCreation.tempoEfficiency[
        attackingTeam.tactic.tempo
      ],
    SIMULATION_CONFIG.shotCreation.minimumChance,
    SIMULATION_CONFIG.shotCreation.maximumChance,
  );

  if (random.chance(shotChance)) {
    resolveShot(state, side, random);
  }
}

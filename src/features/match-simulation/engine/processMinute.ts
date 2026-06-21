import type { FoulOutcome } from "../domain/MatchEvent";
import type { MatchState } from "../domain/MatchState";
import type { Team } from "../domain/Team";
import type { Side } from "./Side";
import {
  calculateAttackProbability,
  resolveAttack,
} from "./attackResolver";
import { updateFatigue } from "./fatigueEngine";
import { applyMatchCommands } from "./matchCommands";
import { RandomGenerator } from "./RandomGenerator";
import {
  averagePlayerEnergy,
  clamp,
  getTeam,
  getTeamStats,
} from "./simulationHelpers";
import { SIMULATION_CONFIG } from "./simulationConfig";
import { calculateTeamStrength } from "./teamStrength";

function calculateHomePossessionChance(
  state: MatchState,
): number {
  const homeTeam = getTeam(state, "home");
  const awayTeam = getTeam(state, "away");
  const homeStrength = calculateTeamStrength(homeTeam);
  const awayStrength = calculateTeamStrength(awayTeam);

  const midfieldDifference =
    homeStrength.midfield -
    awayStrength.midfield;

  const homeEnergy = averagePlayerEnergy(state, "home");
  const awayEnergy = averagePlayerEnergy(state, "away");

  const energyDifference =
    homeEnergy - awayEnergy;

  return clamp(
    SIMULATION_CONFIG.possession.baseChance +
      SIMULATION_CONFIG.possession.homeAdvantage +
      midfieldDifference *
        SIMULATION_CONFIG.possession.midfieldStrengthScale +
      SIMULATION_CONFIG.possession.passingRetention[
        homeTeam.tactic.passingStyle
      ] -
        SIMULATION_CONFIG.possession.passingRetention[
          awayTeam.tactic.passingStyle
        ] +
      SIMULATION_CONFIG.possession.pressingRecovery[
        homeTeam.tactic.pressing
      ] -
        SIMULATION_CONFIG.possession.pressingRecovery[
          awayTeam.tactic.pressing
        ] +
      energyDifference * SIMULATION_CONFIG.possession.energyDifferenceScale,
    SIMULATION_CONFIG.possession.minimumChance,
    SIMULATION_CONFIG.possession.maximumChance,
  );
}

function getFoulChance(team: Team): number {
  return SIMULATION_CONFIG.discipline.foulChance[team.tactic.pressing];
}

function resolveFoulOutcome(
  random: RandomGenerator,
): FoulOutcome {
  const roll = random.next();
  const { continuation } = SIMULATION_CONFIG.discipline;

  if (roll < continuation.stoppage) {
    return "stoppage";
  }

  if (roll < continuation.stoppage + continuation.advantage) {
    return "advantage";
  }

  return "free_kick";
}

function resolveFoul(
  state: MatchState,
  attackingSide: Side,
  defendingSide: Side,
  random: RandomGenerator,
): FoulOutcome | null {
  const defendingTeam = getTeam(state, defendingSide);
  const defendingStats = getTeamStats(state, defendingSide);

  if (
    !random.chance(
      getFoulChance(defendingTeam),
    )
  ) {
    return null;
  }

  defendingStats.fouls += 1;
  const outcome = resolveFoulOutcome(random);

  state.events.push({
    minute: state.minute,
    type: "foul",
    teamId: defendingTeam.id,
    foulOutcome: outcome,
    description: `Pelanggaran dilakukan oleh ${defendingTeam.name}.`,
  });

  const yellowCardChance =
    SIMULATION_CONFIG.discipline.yellowCardChance[
      defendingTeam.tactic.pressing
    ];

  if (random.chance(yellowCardChance)) {
    defendingStats.yellowCards += 1;

    state.events.push({
      minute: state.minute,
      type: "yellow_card",
      teamId: defendingTeam.id,
      description: `Kartu kuning untuk pemain ${defendingTeam.name}.`,
    });
  }

  const attackingTeam = getTeam(state, attackingSide);

  if (outcome === "advantage") {
    state.events.push({
      minute: state.minute,
      type: "advantage",
      teamId: attackingTeam.id,
      description: `Keuntungan diberikan kepada ${attackingTeam.name}.`,
    });
  }

  if (outcome === "free_kick") {
    state.events.push({
      minute: state.minute,
      type: "free_kick",
      teamId: attackingTeam.id,
      description: `${attackingTeam.name} mendapat tendangan bebas.`,
    });
  }

  return outcome;
}

function resolveOpenPlayAttack(
  state: MatchState,
  attackingSide: Side,
  random: RandomGenerator,
): void {
  const attackProbability = calculateAttackProbability(
    state,
    attackingSide,
  );

  if (random.chance(attackProbability)) {
    resolveAttack(state, attackingSide, random);
  }
}

export function processMinute(
  state: MatchState,
  random: RandomGenerator,
): MatchState {
  if (state.isFinished) {
    return state;
  }

  state.minute += 1;
  applyMatchCommands(state);

  const homePossessionChance =
    calculateHomePossessionChance(state);

  const attackingSide: Side =
    random.chance(homePossessionChance)
      ? "home"
      : "away";

  getTeamStats(state, attackingSide).possessionTicks += 1;

  const defendingSide: Side =
    attackingSide === "home"
      ? "away"
      : "home";

  const foulOutcome = resolveFoul(
    state,
    attackingSide,
    defendingSide,
    random,
  );

  if (foulOutcome === "advantage" || foulOutcome === "free_kick") {
    resolveAttack(state, attackingSide, random);
  } else if (foulOutcome === null) {
    resolveOpenPlayAttack(state, attackingSide, random);
  }

  updateFatigue(state);

  if (state.minute >= 90) {
    state.isFinished = true;
  }

  return state;
}

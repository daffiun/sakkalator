import type { MatchState } from "../domain/MatchState";
import type { Player } from "../domain/Player";
import type { Side } from "./Side";
import { RandomGenerator } from "./RandomGenerator";
import { clamp, getTeam, getTeamStats } from "./simulationHelpers";
import { SIMULATION_CONFIG } from "./simulationConfig";
import { calculateTeamStrength } from "./teamStrength";

function getShooters(
  players: Player[],
): Player[] {
  const preferredPlayers = players.filter((player) =>
    ["ST", "LW", "RW", "CAM", "CM"].includes(
      player.position,
    ),
  );

  return preferredPlayers.length > 0
    ? preferredPlayers
    : players.filter((player) => player.position !== "GK");
}

export function resolveShot(
  state: MatchState,
  side: Side,
  random: RandomGenerator,
): void {
  const attackingTeam = getTeam(state, side);
  const defendingTeam = getTeam(
    state,
    side === "home" ? "away" : "home",
  );
  const attackingStats = getTeamStats(state, side);

  const shooters = getShooters(
    attackingTeam.players,
  );

  const shooter = random.pick(shooters);

  const attackStrength =
    calculateTeamStrength(attackingTeam).attack;

  const defendingStrength =
    calculateTeamStrength(defendingTeam);

  const chanceRoll = random.next();

  let chanceQuality: number;

  if (chanceRoll < SIMULATION_CONFIG.chanceQuality.lowThreshold) {
    chanceQuality = random.between(...SIMULATION_CONFIG.chanceQuality.lowRange);
  } else if (chanceRoll < SIMULATION_CONFIG.chanceQuality.mediumThreshold) {
    chanceQuality = random.between(...SIMULATION_CONFIG.chanceQuality.mediumRange);
  } else if (chanceRoll < SIMULATION_CONFIG.chanceQuality.highThreshold) {
    chanceQuality = random.between(...SIMULATION_CONFIG.chanceQuality.highRange);
  } else {
    chanceQuality = random.between(...SIMULATION_CONFIG.chanceQuality.clearRange);
  }

  const shooterQuality =
    SIMULATION_CONFIG.shooterQuality.base +
    shooter.shooting / SIMULATION_CONFIG.shooterQuality.shootingScale +
    shooter.composure / SIMULATION_CONFIG.shooterQuality.composureScale;

  const defensivePressure =
    clamp(
      1 +
        (attackStrength - defendingStrength.defense) /
          SIMULATION_CONFIG.defensivePressure.strengthDifferenceScale,
      SIMULATION_CONFIG.defensivePressure.minimumModifier,
      SIMULATION_CONFIG.defensivePressure.maximumModifier,
    );

  const goalkeeperQuality = clamp(
    SIMULATION_CONFIG.goalkeeperQuality.baseModifier -
      defendingStrength.goalkeeping /
        SIMULATION_CONFIG.goalkeeperQuality.ratingScale,
    SIMULATION_CONFIG.goalkeeperQuality.minimumModifier,
    SIMULATION_CONFIG.goalkeeperQuality.maximumModifier,
  );

  const xg = clamp(
    chanceQuality *
      shooterQuality *
      defensivePressure *
      goalkeeperQuality,
    SIMULATION_CONFIG.xg.minimum,
    SIMULATION_CONFIG.xg.maximum,
  );

  attackingStats.shots += 1;
  attackingStats.xg += xg;

  const onTargetChance = clamp(
    SIMULATION_CONFIG.onTarget.baseChance +
      shooter.shooting * SIMULATION_CONFIG.onTarget.shootingScale +
      shooter.composure * SIMULATION_CONFIG.onTarget.composureScale,
    SIMULATION_CONFIG.onTarget.minimumChance,
    SIMULATION_CONFIG.onTarget.maximumChance,
  );

  const isOnTarget = random.chance(
    onTargetChance,
  );

  if (!isOnTarget) {
    state.events.push({
      minute: state.minute,
      type: "shot",
      teamId: attackingTeam.id,
      playerId: shooter.id,
      xg,
      description: `${shooter.name} melepaskan tembakan, tetapi bola melebar.`,
    });

    return;
  }

  attackingStats.shotsOnTarget += 1;

  state.events.push({
    minute: state.minute,
    type: "shot_on_target",
    teamId: attackingTeam.id,
    playerId: shooter.id,
    xg,
    description: `Tembakan ${shooter.name} mengarah ke gawang.`,
  });

  const goalChanceGivenOnTarget = clamp(
    xg / onTargetChance,
    SIMULATION_CONFIG.goalGivenOnTarget.minimumChance,
    SIMULATION_CONFIG.goalGivenOnTarget.maximumChance,
  );

  const isGoal = random.chance(
    goalChanceGivenOnTarget,
  );

  if (isGoal) {
    if (side === "home") {
      state.homeScore += 1;
    } else {
      state.awayScore += 1;
    }

    state.events.push({
      minute: state.minute,
      type: "goal",
      teamId: attackingTeam.id,
      playerId: shooter.id,
      xg,
      description: `GOL! ${shooter.name} mencetak gol untuk ${attackingTeam.name}.`,
    });

    return;
  }

  state.events.push({
    minute: state.minute,
    type: "save",
    teamId: defendingTeam.id,
    playerId: shooter.id,
    xg,
    description: `Tembakan ${shooter.name} berhasil diselamatkan penjaga gawang.`,
  });
}

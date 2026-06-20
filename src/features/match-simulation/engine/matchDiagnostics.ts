import type { MatchState } from "../domain/MatchState";
import type { Side } from "./Side";
import {
  averagePlayerEnergy,
  countTeamEvents,
  getTeamStats,
} from "./simulationHelpers";

export interface TeamMatchDiagnostics {
  possessionPercentage: number;
  attacks: number;
  shots: number;
  shotsOnTarget: number;
  xg: number;
  goals: number;
  fouls: number;
  yellowCards: number;
  remainingEnergy: number;
}

export interface MatchDiagnostics {
  home: TeamMatchDiagnostics;
  away: TeamMatchDiagnostics;
}

function createTeamDiagnostics(
  state: MatchState,
  side: Side,
): TeamMatchDiagnostics {
  const stats = getTeamStats(state, side);
  const totalPossessionTicks =
    state.homeStats.possessionTicks + state.awayStats.possessionTicks;
  const possessionTicks = stats.possessionTicks;

  return {
    possessionPercentage:
      totalPossessionTicks === 0
        ? 0
        : (possessionTicks / totalPossessionTicks) * 100,
    attacks: countTeamEvents(state, side, "attack"),
    shots: stats.shots,
    shotsOnTarget: stats.shotsOnTarget,
    xg: stats.xg,
    goals: side === "home" ? state.homeScore : state.awayScore,
    fouls: stats.fouls,
    yellowCards: stats.yellowCards,
    remainingEnergy: averagePlayerEnergy(state, side),
  };
}

export function calculateMatchDiagnostics(
  state: MatchState,
): MatchDiagnostics {
  return {
    home: createTeamDiagnostics(state, "home"),
    away: createTeamDiagnostics(state, "away"),
  };
}

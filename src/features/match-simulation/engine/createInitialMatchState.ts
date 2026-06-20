import type { MatchState, MatchStats } from "../domain/MatchState";
import type { Team } from "../domain/Team";

function createEmptyStats(): MatchStats {
  return {
    possessionTicks: 0,
    shots: 0,
    shotsOnTarget: 0,
    xg: 0,
    fouls: 0,
    yellowCards: 0,
  };
}

function createEnergyMap(
  team: Team,
): Record<string, number> {
  return Object.fromEntries(
    team.players.map((player) => [player.id, 100]),
  );
}

export function createInitialMatchState(
  homeTeam: Team,
  awayTeam: Team,
): MatchState {
  return {
    minute: 0,

    homeTeam,
    awayTeam,

    homeScore: 0,
    awayScore: 0,

    homeStats: createEmptyStats(),
    awayStats: createEmptyStats(),

    homeEnergy: createEnergyMap(homeTeam),
    awayEnergy: createEnergyMap(awayTeam),

    events: [],

    isFinished: false,
  };
}

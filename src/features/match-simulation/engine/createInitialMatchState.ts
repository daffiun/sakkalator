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

function createMatchTeamSnapshot(team: Team): Team {
  return {
    ...team,
    tactic: { ...team.tactic },
    players: team.players.map((player) => ({ ...player })),
  };
}

export function createInitialMatchState(
  homeTeam: Team,
  awayTeam: Team,
): MatchState {
  const homeTeamSnapshot = createMatchTeamSnapshot(homeTeam);
  const awayTeamSnapshot = createMatchTeamSnapshot(awayTeam);

  return {
    minute: 0,

    homeTeam: homeTeamSnapshot,
    awayTeam: awayTeamSnapshot,

    homeScore: 0,
    awayScore: 0,

    homeStats: createEmptyStats(),
    awayStats: createEmptyStats(),

    homeEnergy: createEnergyMap(homeTeamSnapshot),
    awayEnergy: createEnergyMap(awayTeamSnapshot),

    events: [],
    commands: [],

    isFinished: false,
  };
}

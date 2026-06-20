import type { MatchEventType } from "../domain/MatchEvent";
import type { MatchState, MatchStats } from "../domain/MatchState";
import type { Team } from "../domain/Team";
import type { Side } from "./Side";

export function clamp(
  value: number,
  minimum: number,
  maximum: number,
): number {
  return Math.max(minimum, Math.min(maximum, value));
}

export function getTeam(state: MatchState, side: Side): Team {
  return side === "home" ? state.homeTeam : state.awayTeam;
}

export function getTeamStats(state: MatchState, side: Side): MatchStats {
  return side === "home" ? state.homeStats : state.awayStats;
}

export function getTeamEnergy(
  state: MatchState,
  side: Side,
): Record<string, number> {
  return side === "home" ? state.homeEnergy : state.awayEnergy;
}

export function averagePlayerEnergy(
  state: MatchState,
  side: Side,
): number {
  const team = getTeam(state, side);
  const energy = getTeamEnergy(state, side);
  const values = team.players.map((player) => energy[player.id] ?? 100);

  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

export function countTeamEvents(
  state: MatchState,
  side: Side,
  type: MatchEventType,
): number {
  const teamId = getTeam(state, side).id;

  return state.events.filter(
    (event) => event.type === type && event.teamId === teamId,
  ).length;
}

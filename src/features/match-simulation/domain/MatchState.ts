import type { MatchEvent } from './MatchEvent';
import type { MatchCommand } from "./MatchCommand";
import type { Team } from "./Team";

export interface MatchStats {
  possessionTicks: number;
  shots: number;
  shotsOnTarget: number;
  xg: number;
  fouls: number;
  yellowCards: number;
}

export interface MatchState {
  minute: number;

  homeTeam: Team;
  awayTeam: Team;

  homeScore: number;
  awayScore: number;

  homeStats: MatchStats;
  awayStats: MatchStats;

  homeEnergy: Record<string, number>;
  awayEnergy: Record<string, number>;

  events: MatchEvent[];
  commands: MatchCommand[];

  isFinished: boolean;
}

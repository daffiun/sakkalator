export type MatchEventType =
  | "attack"
  | "shot"
  | "shot_on_target"
  | "save"
  | "goal"
  | "foul"
  | "advantage"
  | "free_kick"
  | "yellow_card";

export type FoulOutcome =
  | "stoppage"
  | "advantage"
  | "free_kick";

export interface MatchEvent {
  minute: number;
  type: MatchEventType;
  teamId: string;
  playerId?: string;
  description: string;
  xg?: number;
  foulOutcome?: FoulOutcome;
}

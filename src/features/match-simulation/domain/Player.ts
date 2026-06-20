export type PlayerPosition =
  | 'GK'
  | "CB"
  | "LB"
  | "RB"
  | "CDM"
  | "CM"
  | "CAM"
  | "LM"
  | "RM"
  | "LW"
  | "RW"
  | "CF"
  | "ST";

export interface Player {
  id: string;
  name: string;
  position: PlayerPosition;

  passing: number;
  shooting: number;
  dribbling: number;
  defending: number;
  pace: number;
  stamina: number;
  composure: number;
  goalkeeping: number;
}

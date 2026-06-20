import type { Player } from './Player';
import type { Tactic } from "./Tactic";

export interface Team {
  id: string;
  name: string;
  players: Player[];
  tactic: Tactic;
}

import type { Tactic } from "./Tactic";

export interface ChangeTacticCommand {
  id: string;
  minute: number;
  teamId: string;
  type: "change_tactic";
  payload: Tactic;
}

export type MatchCommand = ChangeTacticCommand;

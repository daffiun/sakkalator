import type { MatchCommand } from "../domain/MatchCommand";
import type { MatchState } from "../domain/MatchState";
import type { Tactic } from "../domain/Tactic";

function isValidTactic(tactic: Tactic): boolean {
  return ["attacking", "balanced", "defensive"].includes(tactic.mentality)
    && ["high", "medium", "low"].includes(tactic.pressing)
    && ["fast", "normal", "slow"].includes(tactic.tempo)
    && ["short", "mixed", "direct"].includes(tactic.passingStyle);
}

export function scheduleMatchCommand(state: MatchState, command: MatchCommand): void {
  const teamIds = [state.homeTeam.id, state.awayTeam.id];

  if (!teamIds.includes(command.teamId) || command.minute <= state.minute || command.minute > 90 || !isValidTactic(command.payload)) {
    throw new Error("Invalid match command");
  }

  if (state.commands.some((item) => item.id === command.id)) {
    throw new Error("Duplicate match command id");
  }

  state.commands.push({ ...command, payload: { ...command.payload } });
  state.commands.sort((left, right) => left.minute - right.minute || left.id.localeCompare(right.id));
}

export function applyMatchCommands(state: MatchState): void {
  for (const command of state.commands) {
    if (command.minute !== state.minute) continue;
    const team = command.teamId === state.homeTeam.id ? state.homeTeam : state.awayTeam;
    team.tactic = { ...command.payload };
  }
}

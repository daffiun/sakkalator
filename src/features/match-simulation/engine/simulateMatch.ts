import type { MatchState } from "../domain/MatchState";
import type { Team } from "../domain/Team";
import { createInitialMatchState } from "./createInitialMatchState";
import { MatchEngine } from "./MatchEngine";
import { RandomGenerator } from "./RandomGenerator";

export function simulateMatch(
  homeTeam: Team,
  awayTeam: Team,
  seed: number,
): MatchState {
  const initialState =
    createInitialMatchState(
      homeTeam,
      awayTeam,
    );

  const random = new RandomGenerator(seed);

  const engine = new MatchEngine(
    initialState,
    random,
  );

  return engine.simulateFullMatch();
}
